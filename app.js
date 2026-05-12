let currentUser = null;
const API = "http://localhost:1019";

async function api(endpoint, options = {}) {
  try {
    const res = await fetch(API + endpoint, options);
    return await res.json();
  } catch (e) {
    console.error(e);
    return { success: false };
  }
}

function handleCredentialResponse(response) {
  const payload = JSON.parse(atob(response.credential.split('.')[1]));
  api('/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      googleId: payload.sub,
      name: payload.name,
      email: payload.email,
      picture: payload.picture
    })
  }).then(data => {
    if (data.success) {
      currentUser = data.user;
      loginSuccess();
    }
  });
}

function demoLogin() {
  currentUser = {
    username: "demo_user",
    avatar: "https://picsum.photos/id/64/128/128"
  };
  loginSuccess();
}

function loginSuccess() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('main-app').classList.remove('hidden');
  document.getElementById('nav-avatar').src = currentUser.avatar;
  loadFeed();
  renderStories();
}

function renderStories() {
  document.getElementById('stories').innerHTML = `
    <div class="flex flex-col items-center gap-1">
      <div class="w-16 h-16 rounded-full ring-2 ring-orange-500 p-0.5">
        <img src="${currentUser.avatar}" class="rounded-full w-full h-full object-cover">
      </div>
      <span class="text-xs">You</span>
    </div>`;
}

async function loadFeed() {
  const posts = await api('/posts');
  const container = document.getElementById('posts');
  container.innerHTML = posts.length === 0 
    ? `<div class="text-center py-20 text-zinc-500">No posts yet. Be the first!</div>` 
    : '';

  posts.reverse().forEach(post => {
    const div = document.createElement('div');
    div.className = "bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden";
    div.innerHTML = `
      <div class="px-6 py-4 flex items-center gap-3">
        <img src="${post.avatar}" class="w-10 h-10 rounded-2xl object-cover">
        <div class="font-semibold">${post.username}</div>
      </div>
      <img src="${post.image}" class="w-full post-image">
      <div class="p-6">
        <div class="flex gap-6 text-3xl mb-4">
          <i class="fa-regular fa-heart cursor-pointer hover:text-red-500"></i>
          <i class="fa-regular fa-comment cursor-pointer"></i>
        </div>
        <div class="font-medium">${post.likes} likes</div>
        <div class="mt-2">
          <span class="font-semibold">${post.username}</span> ${post.caption}
        </div>
        <div class="text-xs text-zinc-500 mt-4">${post.time}</div>
      </div>
    `;
    container.appendChild(div);
  });
}

async function uploadPost() {
  const caption = document.getElementById('caption').value.trim();
  const file = document.getElementById('image-input').files[0];

  if (!file) return alert("Please select an image");

  const formData = new FormData();
  formData.append('image', file);
  formData.append('username', currentUser.username);
  formData.append('avatar', currentUser.avatar);
  formData.append('caption', caption);

  const result = await fetch(`${API}/posts`, { method: 'POST', body: formData })
    .then(r => r.json());

  if (result.success) {
    alert("✅ Post uploaded!");
    closeModal();
    loadFeed();
  } else {
    alert("Upload failed");
  }
}

function closeModal() {
  document.getElementById('upload-modal').classList.add('hidden');
  document.getElementById('caption').value = '';
  document.getElementById('image-input').value = '';
}

function goTo(page) {
  if (page === 'add') document.getElementById('upload-modal').classList.remove('hidden');
  if (page === 'feed') loadFeed();
}

window.onload = () => {
  google.accounts.id.initialize({
    client_id: "YOUR_GOOGLE_CLIENT_ID_HERE",
    callback: handleCredentialResponse
  });

  google.accounts.id.renderButton(document.getElementById("google-btn"), {
    theme: "filled_black", size: "large", width: "100%"
  });
};