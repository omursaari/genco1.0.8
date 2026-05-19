const SUPABASE_URL = 'https://sjhbkopllhuprmkujqii.supabase.co';
const SUPABASE_KEY = 'sb_publishable_emdcjlhX2GD5T8bKnArY4A_Z7RNtVT4';

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

/* ─── AUTH HELPERS ─── */

async function sbLogin(email, password) {
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

async function sbRegister(email, password, meta) {
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: { data: meta }
  });
  if (error) throw error;
  return data;
}

async function sbLogout() {
  await sb.auth.signOut();
}

async function sbGetSession() {
  const { data } = await sb.auth.getSession();
  return data.session;
}

/* ─── PROFILE HELPERS ─── */

async function sbFindEmailByUsername(username) {
  const { data, error } = await sb
    .from('profiles')
    .select('id, email, username')
    .eq('username', username.trim())
    .single();
  if (error) throw error;
  return data;
}

async function sbGetProfile(userId) {
  const { data, error } = await sb
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
}

async function sbUpdateProfile(userId, updates) {
  const { error } = await sb
    .from('profiles')
    .update(updates)
    .eq('id', userId);
  if (error) throw error;
}

async function sbGetStats(userId) {
  const { data, error } = await sb
    .from('user_stats')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
}

async function sbUpdateStats(userId, updates) {
  const { error } = await sb
    .from('user_stats')
    .update(updates)
    .eq('id', userId);
  if (error) throw error;
}

/* ─── TASKS ─── */

async function sbGetTasks() {
  const { data, error } = await sb
    .from('tasks')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

async function sbCreateTask(task) {
  const { data, error } = await sb.from('tasks').insert(task).select().single();
  if (error) throw error;
  return data;
}

async function sbUpdateTask(taskId, updates) {
  const { error } = await sb.from('tasks').update(updates).eq('id', taskId);
  if (error) throw error;
}

async function sbDeleteTask(taskId) {
  const { error } = await sb.from('tasks').update({ is_active: false }).eq('id', taskId);
  if (error) throw error;
}

/* ─── TASK SUBMISSIONS ─── */

async function sbGetMySubmissions(userId) {
  const { data, error } = await sb
    .from('task_submissions')
    .select('*, tasks(title, emoji, coin_reward, xp_reward)')
    .eq('user_id', userId)
    .order('submitted_at', { ascending: false });
  if (error) throw error;
  return data;
}

async function sbGetAllSubmissions() {
  const { data, error } = await sb
    .from('task_submissions')
    .select('*, tasks(title, emoji, coin_reward, xp_reward), profiles!task_submissions_user_id_fkey(username, full_name, profile_photo_url)')
    .order('submitted_at', { ascending: false });
  if (error) {
    console.error('sbGetAllSubmissions error:', error);
    throw error;
  }
  return data;
}

async function sbSubmitTask(submission) {
  const { data, error } = await sb
    .from('task_submissions')
    .insert(submission)
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function sbApproveSubmission(submissionId, adminId) {
  const { data, error } = await sb
    .from('task_submissions')
    .update({ status: 'approved', reviewed_at: new Date().toISOString(), reviewed_by: adminId })
    .eq('id', submissionId)
    .select('*, tasks(coin_reward, xp_reward), user_id')
    .single();
  if (error) throw error;
  return data;
}

async function sbRejectSubmission(submissionId, adminId, reason) {
  const { error } = await sb
    .from('task_submissions')
    .update({
      status: 'rejected',
      reviewed_at: new Date().toISOString(),
      reviewed_by: adminId,
      rejection_reason: reason
    })
    .eq('id', submissionId);
  if (error) throw error;
}

/* ─── REWARDS ─── */

async function sbGetRewards() {
  const { data, error } = await sb
    .from('rewards')
    .select('*')
    .eq('is_active', true)
    .order('coin_cost', { ascending: true });
  if (error) throw error;
  return data;
}

async function sbCreateReward(reward) {
  const { data, error } = await sb.from('rewards').insert(reward).select().single();
  if (error) throw error;
  return data;
}

async function sbUpdateReward(rewardId, updates) {
  const { error } = await sb.from('rewards').update(updates).eq('id', rewardId);
  if (error) throw error;
}

async function sbDeleteReward(rewardId) {
  const { error } = await sb.from('rewards').update({ is_active: false }).eq('id', rewardId);
  if (error) throw error;
}

async function sbRedeemReward(userId, rewardId) {
  const { data, error } = await sb
    .from('reward_redemptions')
    .insert({ user_id: userId, reward_id: rewardId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

/* ─── LEADERBOARD ─── */

async function sbGetLeaderboard() {
  const { data, error } = await sb
    .from('user_stats')
    .select('id, xp, coin, gcoin, level, profiles(username, full_name, team, profile_photo_url, equipped_cosmetics)')
    .order('xp', { ascending: false })
    .limit(50);
  if (error) throw error;
  return data;
}

/* ─── NOTIFICATIONS ─── */

async function sbGetNotifications(userId) {
  const { data, error } = await sb
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(30);
  if (error) throw error;
  return data;
}

async function sbMarkNotifRead(notifId) {
  await sb.from('notifications').update({ is_read: true }).eq('id', notifId);
}

async function sbClearAllNotifications(userId) {
  const { error, count } = await sb.from('notifications').delete({ count: 'exact' }).eq('user_id', userId);
  if (error) throw error;
  return count;
}

async function sbAddNotification(userId, title, message, type) {
  await sb.from('notifications').insert({ user_id: userId, title, message, type });
}

/* ─── ADMIN ─── */

async function sbGetAllUsers() {
  const { data, error } = await sb
    .from('profiles')
    .select('*, user_stats(xp, coin, level, tasks_completed, streak)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

async function sbGetAdmins() {
  const { data, error } = await sb
    .from('profiles')
    .select('*, user_stats(xp, coin, tasks_completed)')
    .eq('role', 'admin')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data;
}

async function sbSuspendUser(userId, suspended) {
  const { error } = await sb.from('profiles').update({ is_suspended: suspended }).eq('id', userId);
  if (error) throw error;
}

async function sbDeleteUserProfile(userId) {
  const { error } = await sb.from('profiles').delete().eq('id', userId);
  if (error) throw error;
}

async function sbAdminGiveBonus(userId, coinDelta, xpDelta) {
  const { error } = await sb.rpc('admin_give_bonus', {
    target_user_id: userId,
    coin_delta: coinDelta,
    xp_delta: xpDelta
  });
  if (error) throw error;
}

async function sbAdminSendNotif(userId, title, message, type) {
  const { error } = await sb.rpc('admin_send_notification', {
    target_user_id: userId,
    notif_title: title,
    notif_message: message,
    notif_type: type || 'admin_message'
  });
  if (error) throw error;
}

/* ─── FRIENDS ─── */

async function sbFindUserByCode(code) {
  const { data, error } = await sb
    .from('profiles')
    .select('id, username, full_name, team, emoji_status, bio, friend_code, profile_photo_url, user_stats(xp, level, tasks_completed, streak)')
    .eq('friend_code', code.trim())
    .single();
  if (error) throw error;
  return data;
}

async function sbGetFriends(userId) {
  const [sent, recv] = await Promise.all([
    sb.from('friendships').select('addressee_id').eq('requester_id', userId),
    sb.from('friendships').select('requester_id').eq('addressee_id', userId)
  ]);
  const ids = [
    ...((sent.data || []).map(f => f.addressee_id)),
    ...((recv.data || []).map(f => f.requester_id))
  ];
  if (!ids.length) return [];
  const { data, error } = await sb
    .from('profiles')
    .select('id, username, full_name, team, emoji_status, bio, friend_code, profile_photo_url, user_stats(xp, level, tasks_completed, streak)')
    .in('id', ids);
  if (error) throw error;
  return data;
}

async function sbCheckFriendship(userId, friendId) {
  const { data } = await sb
    .from('friendships')
    .select('id')
    .or(`and(requester_id.eq.${userId},addressee_id.eq.${friendId}),and(requester_id.eq.${friendId},addressee_id.eq.${userId})`)
    .limit(1);
  return !!(data && data.length);
}

async function sbAddFriend(requesterId, addresseeId) {
  const { error } = await sb
    .from('friendships')
    .insert({ requester_id: requesterId, addressee_id: addresseeId });
  if (error) throw error;
}

async function sbRemoveFriend(userId, friendId) {
  await Promise.all([
    sb.from('friendships').delete().eq('requester_id', userId).eq('addressee_id', friendId),
    sb.from('friendships').delete().eq('requester_id', friendId).eq('addressee_id', userId)
  ]);
}

async function sbSendFriendRequest(requesterId, addresseeId) {
  const { data: req } = await sb
    .from('profiles')
    .select('username, full_name')
    .eq('id', requesterId)
    .single();
  const name = req?.full_name || req?.username || 'Bir kullanıcı';
  await sb.from('notifications').insert({
    user_id: addresseeId,
    title: 'Arkadaşlık İsteği 👥',
    message: JSON.stringify({ text: `${name} sana arkadaşlık isteği gönderdi.`, requesterId, requesterName: name }),
    type: 'friend_request',
    is_read: false
  });
}

/* ─── PARTNERS (İŞ ORTAKLARI) ─── */

async function sbGetPartners() {
  const { data, error } = await sb
    .from('partners')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data;
}

async function sbCreatePartner(partner) {
  const { data, error } = await sb.from('partners').insert(partner).select().single();
  if (error) throw error;
  return data;
}

async function sbUpdatePartner(partnerId, updates) {
  const { error } = await sb.from('partners').update(updates).eq('id', partnerId);
  if (error) throw error;
}

async function sbUploadPartnerLogo(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  const path = `${Date.now()}.${ext}`;
  const { error } = await sb.storage.from('partner-logos').upload(path, file, { upsert: true });
  if (error) throw error;
  const { data } = sb.storage.from('partner-logos').getPublicUrl(path);
  return data.publicUrl;
}

async function sbDeletePartner(partnerId) {
  const { error } = await sb.from('partners').update({ is_active: false }).eq('id', partnerId);
  if (error) throw error;
}

/* ─── EVENTS (ETKİNLİKLER) ─── */

async function sbGetEvents() {
  const { data, error } = await sb
    .from('events')
    .select('*')
    .order('event_date', { ascending: true });
  if (error) throw error;
  return data;
}

async function sbCreateEvent(event) {
  const { data, error } = await sb.from('events').insert(event).select().single();
  if (error) throw error;
  return data;
}

async function sbDeleteEvent(eventId) {
  const { error } = await sb.from('events').delete().eq('id', eventId);
  if (error) throw error;
}

/* ─── DELETE USER ALL DATA ─── */

async function sbDeleteUserAllData(userId) {
  const { error } = await sb.rpc('admin_delete_user', { target_user_id: userId });
  if (error) throw new Error('Kullanıcı silinemedi: ' + error.message);
}

/* ─── ADMIN DAILY OVERVIEW ─── */

async function sbGetAllDailyTasksToday() {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await sb
    .from('user_daily_tasks')
    .select('user_id, task_id, profiles(id, username, full_name, profile_photo_url), tasks(id, title, emoji)')
    .eq('assigned_date', today);
  if (error) throw error;
  return data;
}

async function sbGetTodaySubmissions() {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await sb
    .from('task_submissions')
    .select('user_id, task_id, status')
    .gte('submitted_at', today + 'T00:00:00.000Z');
  if (error) throw error;
  return data;
}

/* ─── DAILY TASKS ─── */

async function sbAssignDailyTasks(userId) {
  const today = new Date().toISOString().split('T')[0];

  // Zaten atanmışsa tekrar atama
  const { data: existing } = await sb
    .from('user_daily_tasks')
    .select('id')
    .eq('user_id', userId)
    .eq('assigned_date', today)
    .limit(1);
  if (existing && existing.length > 0) return;

  // Aktif görevleri çek
  const { data: tasks, error: tErr } = await sb
    .from('tasks')
    .select('id')
    .eq('is_active', true);
  if (tErr) throw tErr;
  if (!tasks || !tasks.length) return;

  // 10 tanesini rastgele seç (Fisher-Yates)
  const shuffled = [...tasks].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, Math.min(10, shuffled.length));

  const rows = picked.map(t => ({ user_id: userId, task_id: t.id, assigned_date: today }));
  const { error: iErr } = await sb.from('user_daily_tasks').insert(rows);
  if (iErr) throw iErr;
}

async function sbGetUserDailyTasks(userId) {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await sb
    .from('user_daily_tasks')
    .select('*, tasks(id, title, description, emoji, coin_reward, xp_reward, category, difficulty, is_active)')
    .eq('user_id', userId)
    .eq('assigned_date', today);
  if (error) throw error;
  return data;
}

async function sbClearUserDailyTasksToday(userId) {
  const today = new Date().toISOString().split('T')[0];
  await sb.from('user_daily_tasks').delete().eq('user_id', userId).eq('assigned_date', today);
}

async function sbClearAllDailyTasksToday() {
  const today = new Date().toISOString().split('T')[0];
  await sb.from('user_daily_tasks').delete().eq('assigned_date', today);
}

/* ─── HELP MESSAGES ─── */

async function sbSendHelpMessage(userId, topic, message) {
  const { data, error } = await sb
    .from('help_messages')
    .insert({ user_id: userId, topic, message, status: 'open' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function sbGetHelpMessages() {
  const { data, error } = await sb
    .from('help_messages')
    .select('*, profiles(username, full_name)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

async function sbReplyHelpMessage(msgId, reply) {
  const { error } = await sb
    .from('help_messages')
    .update({ admin_reply: reply, status: 'replied', replied_at: new Date().toISOString() })
    .eq('id', msgId);
  if (error) throw error;
}

async function sbCloseHelpMessage(msgId) {
  const { error } = await sb
    .from('help_messages')
    .update({ status: 'closed' })
    .eq('id', msgId);
  if (error) throw error;
}

async function sbUploadProof(userId, file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = e => {
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        canvas.width  = Math.round(img.width  * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/* ─── WEEKLY SPIN ─── */
function _localDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

async function sbCheckWeeklySpin(userId) {
  const today = _localDate();
  const { data, error } = await sb
    .from('weekly_spins')
    .select('id')
    .eq('user_id', userId)
    .eq('spin_date', today)
    .maybeSingle();
  if (error) throw error;
  return data; // null = not yet spun today
}

async function sbRecordWeeklySpin(userId, coinReward, xpReward) {
  const today = _localDate();
  const { error } = await sb.from('weekly_spins').insert({
    user_id: userId,
    spin_date: today,
    coin_reward: coinReward,
    xp_reward: xpReward
  });
  if (error) throw error;
}
