/* =====================================================================
   SMARTFIX VOICE MODULE — Real Microphone Recording & Live Equalizer
   Captures genuine audio via MediaRecorder + optional SpeechRecognition
   ===================================================================== */
(function () {
  let mediaRecorder = null;
  let audioChunks = [];
  let stream = null;
  let audioCtx = null;
  let analyser = null;
  let rafId = null;
  let timerId = null;
  let seconds = 0;
  let recognition = null;
  let recordedDataUrl = null;
  let isRecording = false;

  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function animateBars(eqEl) {
    if (!eqEl) return;
    const bars = Array.from(eqEl.querySelectorAll('span'));
    const dataArray = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;

    function loop() {
      if (!isRecording) return;
      if (analyser && dataArray) {
        analyser.getByteFrequencyData(dataArray);
        bars.forEach((bar, i) => {
          const val = dataArray[i * 2] || 0;
          const h = Math.max(6, Math.min(28, (val / 255) * 28));
          bar.style.height = `${h}px`;
        });
      } else {
        bars.forEach(bar => {
          bar.style.height = `${Math.floor(Math.random() * 20) + 6}px`;
        });
      }
      rafId = requestAnimationFrame(loop);
    }
    loop();
  }

  function stopVisualizer(eqEl) {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    if (eqEl) {
      eqEl.classList.remove('active');
      eqEl.querySelectorAll('span').forEach(b => { b.style.height = '8px'; });
    }
  }

  function startSpeechTranscript(transcriptEl, transcriptBox) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec || !transcriptEl) return;
    try {
      recognition = new SpeechRec();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      let finalText = '';
      if (transcriptBox) transcriptBox.hidden = false;

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const t = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalText += t + ' ';
          else interim += t;
        }
        transcriptEl.value = (finalText + interim).trim();
      };
      recognition.onerror = () => {};
      recognition.start();
    } catch {
      recognition = null;
    }
  }

  function stopSpeechTranscript() {
    if (recognition) {
      try { recognition.stop(); } catch {}
      recognition = null;
    }
  }

  function stopStream() {
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    if (audioCtx) {
      try { audioCtx.close(); } catch {}
      audioCtx = null;
    }
    analyser = null;
  }

  window.SmartFixVoice = {
    getAudio() {
      return recordedDataUrl;
    },

    isRecording() {
      return isRecording;
    },

    reset() {
      this.stop();
      recordedDataUrl = null;
      seconds = 0;
      const timerEl = document.getElementById('voice-timer');
      const statusEl = document.getElementById('voice-status');
      const previewEl = document.getElementById('recorded-preview');
      const audioEl = document.getElementById('recorded-audio');
      const transBox = document.getElementById('transcript-box');
      const transEl = document.getElementById('voice-transcript');
      if (timerEl) timerEl.textContent = '00:00';
      if (statusEl) statusEl.textContent = 'Tap the mic to record your complaint';
      if (previewEl) previewEl.hidden = true;
      if (audioEl) audioEl.src = '';
      if (transBox) transBox.hidden = true;
      if (transEl) transEl.value = '';
    },

    async toggle(onToast) {
      if (isRecording) {
        this.stop();
        return;
      }

      const micBtn = document.getElementById('btn-mic-record');
      const statusEl = document.getElementById('voice-status');
      const timerEl = document.getElementById('voice-timer');
      const eqEl = document.getElementById('voice-equalizer');
      const previewEl = document.getElementById('recorded-preview');
      const audioEl = document.getElementById('recorded-audio');
      const transBox = document.getElementById('transcript-box');
      const transEl = document.getElementById('voice-transcript');

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (statusEl) statusEl.textContent = 'Microphone API unavailable in this browser. Please switch to Text mode.';
        if (onToast) onToast('Microphone unavailable — please use Text description mode.', 'error');
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioChunks = [];
        seconds = 0;
        recordedDataUrl = null;

        try {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          const source = audioCtx.createMediaStreamSource(stream);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
        } catch {
          analyser = null;
        }

        const options = MediaRecorder.isTypeSupported('audio/webm') ? { mimeType: 'audio/webm' } : {};
        mediaRecorder = new MediaRecorder(stream, options);

        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) audioChunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
          const blob = new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
          const reader = new FileReader();
          reader.onloadend = () => {
            recordedDataUrl = reader.result;
            if (audioEl) audioEl.src = recordedDataUrl;
            if (previewEl) previewEl.hidden = false;
            if (statusEl) statusEl.textContent = 'Voice note captured! Preview below or tap mic to re-record.';
            if (onToast) onToast('Voice recording saved successfully.', 'success');
          };
          reader.readAsDataURL(blob);
          stopStream();
        };

        mediaRecorder.start();
        isRecording = true;

        if (previewEl) previewEl.hidden = true;
        if (micBtn) micBtn.classList.add('recording');
        if (statusEl) statusEl.textContent = 'Recording… Tap mic again to stop';
        if (timerEl) timerEl.textContent = '00:00';
        if (eqEl) eqEl.classList.add('active');

        animateBars(eqEl);
        startSpeechTranscript(transEl, transBox);

        timerId = setInterval(() => {
          seconds += 1;
          if (timerEl) timerEl.textContent = formatTime(seconds);
          if (seconds >= 90) {
            this.stop();
          }
        }, 1000);
      } catch (err) {
        stopStream();
        if (statusEl) statusEl.textContent = 'Microphone permission denied. Allow mic access or switch to Text mode.';
        if (onToast) onToast('Could not access microphone. Check browser permissions.', 'error');
      }
    },

    stop() {
      if (!isRecording) return;
      isRecording = false;
      clearInterval(timerId);
      timerId = null;

      const micBtn = document.getElementById('btn-mic-record');
      const eqEl = document.getElementById('voice-equalizer');
      if (micBtn) micBtn.classList.remove('recording');
      stopVisualizer(eqEl);
      stopSpeechTranscript();

      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        try { mediaRecorder.stop(); } catch {}
      } else {
        stopStream();
      }
    }
  };
})();
