/* =====================================================================
   SMARTFIX STORE — Live Supabase Adapter (Auth, Postgres, Storage, Realtime)
   ===================================================================== */
(function () {
  const cfg = window.SMARTFIX_CONFIG || {};
  const hasSdk = typeof window.supabase !== 'undefined' && typeof window.supabase.createClient === 'function';
  const client = hasSdk && cfg.SUPABASE_URL && cfg.SUPABASE_PUBLISHABLE_KEY
    ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_PUBLISHABLE_KEY)
    : null;

  let cachedSessionUser = null;
  let realtimeChannel = null;

  /* Crisp inline SVG sample issue illustrations */
  function makeSamplePhoto(type) {
    const map = {
      pothole: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e3a5f"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
          <radialGradient id="hole" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#090d16"/><stop offset="70%" stop-color="#3b2615"/><stop offset="100%" stop-color="#475569"/></radialGradient>
        </defs>
        <rect width="640" height="420" fill="url(#sky)"/>
        <rect y="140" width="640" height="45" fill="#14532d" opacity="0.7"/>
        <circle cx="90" cy="135" r="38" fill="#15803d"/><circle cx="135" cy="142" r="28" fill="#166534"/>
        <circle cx="530" cy="130" r="44" fill="#15803d"/><circle cx="580" cy="140" r="30" fill="#166534"/>
        <rect y="180" width="640" height="240" fill="url(#road)"/>
        <rect x="0" y="210" width="640" height="6" fill="#94a3b8" opacity="0.45"/>
        <line x1="20" y1="295" x2="110" y2="295" stroke="#e2e8f0" stroke-width="6" stroke-dasharray="40 20" opacity="0.4"/>
        <line x1="480" y1="295" x2="620" y2="295" stroke="#e2e8f0" stroke-width="6" stroke-dasharray="40 20" opacity="0.4"/>
        <ellipse cx="320" cy="308" rx="135" ry="52" fill="#475569"/>
        <ellipse cx="320" cy="312" rx="115" ry="40" fill="url(#hole)"/>
        <ellipse cx="315" cy="322" rx="68" ry="18" fill="#38bdf8" opacity="0.28"/>
        <rect x="445" y="196" width="8" height="90" fill="#e2e8f0"/>
        <polygon points="449,170 480,224 418,224" fill="#f59e0b" stroke="#0f172a" stroke-width="3"/>
        <text x="449" y="215" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="24" fill="#0f172a">!</text>
        <rect x="20" y="20" width="186" height="32" rx="16" fill="#0f172a" opacity="0.78"/>
        <text x="113" y="41" text-anchor="middle" font-family="monospace" font-size="13" fill="#fcd34d">SAMPLE • POTHOLE</text>
      </svg>`,
      sanitation: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#13293d"/><stop offset="100%" stop-color="#0b1526"/></linearGradient></defs>
        <rect width="640" height="420" fill="url(#bg)"/>
        <rect y="260" width="640" height="160" fill="#1e293b"/>
        <rect x="85" y="220" width="76" height="96" rx="8" fill="#15803d"/>
        <rect x="78" y="212" width="90" height="14" rx="5" fill="#22c55e"/>
        <ellipse cx="265" cy="322" rx="125" ry="38" fill="#57534e"/>
        <circle cx="220" cy="295" r="24" fill="#78716c"/>
        <circle cx="265" cy="285" r="28" fill="#a8a29e"/>
        <circle cx="310" cy="298" r="22" fill="#52525b"/>
        <rect x="190" y="302" width="28" height="16" rx="4" fill="#38bdf8" transform="rotate(-18 190 302)"/>
        <rect x="288" y="305" width="32" height="14" rx="4" fill="#f59e0b" transform="rotate(14 288 305)"/>
        <rect x="20" y="20" width="206" height="32" rx="16" fill="#0f172a" opacity="0.78"/>
        <text x="123" y="41" text-anchor="middle" font-family="monospace" font-size="13" fill="#6ee7b7">SAMPLE • SANITATION</text>
      </svg>`,
      water: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f2942"/><stop offset="100%" stop-color="#0a1929"/></linearGradient></defs>
        <rect width="640" height="420" fill="url(#wall)"/>
        <rect y="275" width="640" height="145" fill="#1e293b"/>
        <rect x="120" y="135" width="160" height="28" rx="8" fill="#94a3b8"/>
        <rect x="105" y="120" width="24" height="155" rx="6" fill="#64748b"/>
        <rect x="255" y="135" width="28" height="44" rx="6" fill="#cbd5e1"/>
        <rect x="220" y="102" width="52" height="12" rx="4" fill="#38bdf8"/>
        <rect x="240" y="114" width="12" height="24" fill="#cbd5e1"/>
        <path d="M269 180 C252 215 286 215 269 180 Z" fill="#22d3ee"/>
        <ellipse cx="290" cy="316" rx="150" ry="34" fill="#0ea5e9" opacity="0.45"/>
        <rect x="20" y="20" width="206" height="32" rx="16" fill="#0f172a" opacity="0.78"/>
        <text x="123" y="41" text-anchor="middle" font-family="monospace" font-size="13" fill="#67e8f9">SAMPLE • WATER LEAK</text>
      </svg>`,
      streetlight: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <defs>
          <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#040814"/><stop offset="100%" stop-color="#111d36"/></linearGradient>
          <radialGradient id="halo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fde047" stop-opacity="0.35"/><stop offset="100%" stop-color="#fde047" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="640" height="420" fill="url(#night)"/>
        <rect y="310" width="640" height="110" fill="#1e293b"/>
        <rect x="210" y="90" width="14" height="240" rx="5" fill="#64748b"/>
        <path d="M217 105 Q290 65 360 105" fill="none" stroke="#94a3b8" stroke-width="10" stroke-linecap="round"/>
        <ellipse cx="362" cy="112" rx="28" ry="12" fill="#475569"/>
        <circle cx="362" cy="122" r="85" fill="url(#halo)"/>
        <ellipse cx="362" cy="120" rx="14" ry="8" fill="#fef08a" opacity="0.65"/>
        <rect x="20" y="20" width="214" height="32" rx="16" fill="#0f172a" opacity="0.78"/>
        <text x="127" y="41" text-anchor="middle" font-family="monospace" font-size="13" fill="#a5b4fc">SAMPLE • STREETLIGHT</text>
      </svg>`
    };
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(map[type] || map.pothole);
  }

  function formatSeq(n) {
    return String(n || 0).padStart(3, '0');
  }

  function mapComplaintRow(row) {
    return {
      uuid: row.id,
      id: formatSeq(row.complaint_no),
      complaintNo: row.complaint_no,
      userId: row.user_id,
      userName: row.user_name,
      userEmail: row.user_email,
      category: row.category,
      description: row.description || '',
      image: row.image_url,
      voiceAudio: row.voice_url || null,
      location: row.location_text,
      coords: row.latitude != null && row.longitude != null
        ? { lat: row.latitude, lng: row.longitude }
        : null,
      status: row.status,
      adminNote: row.admin_note || '',
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  async function dataUrlToBlob(dataUrl) {
    const res = await fetch(dataUrl);
    return await res.blob();
  }

  function extFromMime(mime, fallback) {
    if (!mime) return fallback;
    if (mime.includes('svg')) return 'svg';
    if (mime.includes('png')) return 'png';
    if (mime.includes('webp')) return 'webp';
    if (mime.includes('jpeg') || mime.includes('jpg')) return 'jpg';
    if (mime.includes('webm')) return 'webm';
    if (mime.includes('mp4') || mime.includes('m4a')) return 'm4a';
    if (mime.includes('ogg')) return 'ogg';
    if (mime.includes('mpeg') || mime.includes('mp3')) return 'mp3';
    if (mime.includes('wav')) return 'wav';
    return fallback;
  }

  async function uploadDataUrl(bucket, userId, dataUrl, prefix, fallbackExt) {
    if (!client) throw new Error('Supabase client is not loaded.');
    const blob = await dataUrlToBlob(dataUrl);
    const mime = blob.type || (bucket === cfg.IMAGE_BUCKET ? 'image/jpeg' : 'audio/webm');
    const ext = extFromMime(mime, fallbackExt);
    const path = `${userId}/${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

    const { error } = await client.storage
      .from(bucket)
      .upload(path, blob, { contentType: mime, upsert: false });

    if (error) throw new Error(error.message || 'File upload failed.');

    const { data } = client.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  async function fetchProfile(userId) {
    const { data, error } = await client
      .from('profiles')
      .select('id, full_name, email, role, ward_or_dept')
      .eq('id', userId)
      .single();
    if (error || !data) return null;
    return {
      id: data.id,
      name: data.full_name,
      email: data.email,
      role: data.role,
      ward: data.ward_or_dept
    };
  }

  function ensureClient() {
    if (!client) {
      return {
        ok: false,
        error: 'Supabase SDK failed to load. Check your internet connection and reload.'
      };
    }
    return { ok: true };
  }

  window.SmartFixStore = {
    isCloud: Boolean(client),
    makeSamplePhoto,

    getSession() {
      return cachedSessionUser;
    },

    async restoreSession() {
      if (!client) return null;
      const { data, error } = await client.auth.getSession();
      if (error || !data || !data.session) {
        cachedSessionUser = null;
        return null;
      }
      const profile = await fetchProfile(data.session.user.id);
      cachedSessionUser = profile;
      return profile;
    },

    async logout() {
      cachedSessionUser = null;
      if (realtimeChannel && client) {
        await client.removeChannel(realtimeChannel);
        realtimeChannel = null;
      }
      if (client) {
        await client.auth.signOut();
      }
    },

    async register({ role, name, email, password, ward }) {
      const check = ensureClient();
      if (!check.ok) return check;

      const cleanName = (name || '').trim();
      const cleanEmail = (email || '').trim().toLowerCase();
      if (!cleanName) return { ok: false, error: 'Please enter your full name.' };
      if (!cleanEmail || !cleanEmail.includes('@')) return { ok: false, error: 'Please enter a valid email address.' };
      if (!password || password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };

      const { data, error } = await client.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
            role: role === 'admin' ? 'admin' : 'public',
            ward_or_dept: (ward || '').trim()
          }
        }
      });

      if (error) return { ok: false, error: error.message };

      if (!data.session) {
        return {
          ok: false,
          needsConfirmation: true,
          error: 'Account created! Please check your email inbox to confirm your address before logging in (or disable "Confirm email" in Supabase Auth settings for instant demo login).'
        };
      }

      const profile = await fetchProfile(data.user.id);
      cachedSessionUser = profile || {
        id: data.user.id,
        name: cleanName,
        email: cleanEmail,
        role: role === 'admin' ? 'admin' : 'public',
        ward: ward || ''
      };
      return { ok: true, user: cachedSessionUser };
    },

    async login({ role, email, password }) {
      const check = ensureClient();
      if (!check.ok) return check;

      const cleanEmail = (email || '').trim().toLowerCase();
      if (!cleanEmail || !password) {
        return { ok: false, error: 'Please enter both email and password.' };
      }

      const { data, error } = await client.auth.signInWithPassword({
        email: cleanEmail,
        password
      });

      if (error) return { ok: false, error: error.message };

      const profile = await fetchProfile(data.user.id);
      if (!profile) {
        await client.auth.signOut();
        return { ok: false, error: 'Profile record not found for this account.' };
      }

      if (profile.role !== role) {
        await client.auth.signOut();
        return {
          ok: false,
          error: `This email is registered as a ${profile.role.toUpperCase()} account. Please select "${profile.role === 'admin' ? 'Admin' : 'Public'}" from the Login menu.`
        };
      }

      cachedSessionUser = profile;
      return { ok: true, user: profile };
    },

    async getVillageMetrics() {
      if (!client) return { total: 0, pending: 0, progress: 0, resolved: 0 };
      const { data, error } = await client.rpc('get_village_metrics');
      if (error || !data) return { total: 0, pending: 0, progress: 0, resolved: 0 };
      return {
        total: Number(data.total || 0),
        pending: Number(data.pending || 0),
        progress: Number(data.progress || 0),
        resolved: Number(data.resolved || 0)
      };
    },

    async getComplaints() {
      if (!client) return [];
      const { data, error } = await client
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false });
      if (error || !data) return [];
      return data.map(mapComplaintRow);
    },

    async getComplaintsByUser(userId) {
      if (!client) return [];
      const { data, error } = await client
        .from('complaints')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error || !data) return [];
      return data.map(mapComplaintRow);
    },

    async getComplaintByUuid(uuid) {
      if (!client) return null;
      const { data, error } = await client
        .from('complaints')
        .select('*')
        .eq('id', uuid)
        .single();
      if (error || !data) return null;
      return mapComplaintRow(data);
    },

    async getStatusLogs(complaintUuid) {
      if (!client) return [];
      const { data, error } = await client
        .from('complaint_status_logs')
        .select('old_status, new_status, note, created_at')
        .eq('complaint_id', complaintUuid)
        .order('created_at', { ascending: true });
      if (error || !data) return [];
      return data;
    },

    async addComplaint({ user, category, description, voiceAudio, image, location, coords }) {
      const check = ensureClient();
      if (!check.ok) return check;

      try {
        const imageUrl = await uploadDataUrl(cfg.IMAGE_BUCKET, user.id, image, 'photo', 'jpg');
        let voiceUrl = null;
        if (voiceAudio) {
          voiceUrl = await uploadDataUrl(cfg.AUDIO_BUCKET, user.id, voiceAudio, 'voice', 'webm');
        }

        const { data, error } = await client
          .from('complaints')
          .insert({
            user_id: user.id,
            user_name: user.name,
            user_email: user.email,
            category,
            description: (description || '').trim(),
            image_url: imageUrl,
            voice_url: voiceUrl,
            location_text: location.trim(),
            latitude: coords ? coords.lat : null,
            longitude: coords ? coords.lng : null,
            status: 'Pending'
          })
          .select('*')
          .single();

        if (error) return { ok: false, error: error.message };
        return { ok: true, item: mapComplaintRow(data) };
      } catch (err) {
        return { ok: false, error: err.message || 'Failed to submit complaint.' };
      }
    },

    async updateComplaint(uuid, patch) {
      const check = ensureClient();
      if (!check.ok) return check;

      const dbPatch = {};
      if (patch.status !== undefined) dbPatch.status = patch.status;
      if (patch.adminNote !== undefined) dbPatch.admin_note = patch.adminNote;
      if (cachedSessionUser && cachedSessionUser.role === 'admin') {
        dbPatch.reviewed_by = cachedSessionUser.id;
      }

      const { data, error } = await client
        .from('complaints')
        .update(dbPatch)
        .eq('id', uuid)
        .select('*')
        .single();

      if (error) return { ok: false, error: error.message };
      return { ok: true, item: mapComplaintRow(data) };
    },

    async deleteComplaint(uuid) {
      const check = ensureClient();
      if (!check.ok) return check;

      const { error } = await client
        .from('complaints')
        .delete()
        .eq('id', uuid);

      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },

    subscribeComplaints(onChange) {
      if (!client) return;
      if (realtimeChannel) {
        client.removeChannel(realtimeChannel);
      }
      realtimeChannel = client
        .channel('smartfix-complaints-live')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'complaints' },
          () => {
            if (typeof onChange === 'function') onChange();
          }
        )
        .subscribe();
    },

    getStats(list) {
      const items = list || [];
      return {
        total: items.length,
        pending: items.filter(c => c.status === 'Pending').length,
        progress: items.filter(c => c.status === 'In Progress').length,
        resolved: items.filter(c => c.status === 'Resolved').length
      };
    },

    formatDate(iso) {
      try {
        return new Date(iso).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
      } catch {
        return iso;
      }
    },

    formatDateTime(iso) {
      try {
        return new Date(iso).toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: 'numeric',
          minute: '2-digit'
        });
      } catch {
        return iso;
      }
    }
  };
})();
