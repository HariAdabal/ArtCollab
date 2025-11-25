import { auth, db, storage } from 'firebase-config.js';

const avatarUpload = document.getElementById('avatar-upload');
const profileAvatar = document.getElementById('profile-avatar');
const uploadBtn = document.getElementById('upload-btn');
const displayName = document.getElementById('display-name');
const bio = document.getElementById('bio');
const skills = document.getElementById('skills');
const saveProfileBtn = document.getElementById('save-profile');
const portfolioUpload = document.getElementById('portfolio-upload');
const portfolioGrid = document.getElementById('portfolio-grid');

uploadBtn.addEventListener('click', () => avatarUpload.click());

avatarUpload.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (file) {
    const storageRef = storage.ref(`profile_pics/${auth.currentUser.uid}`);
    await storageRef.put(file);
    const url = await storageRef.getDownloadURL();

    await db.collection('users').doc(auth.currentUser.uid).update({
      profilePic: url
    });
    
    profileAvatar.src = url;
  }
});

saveProfileBtn.addEventListener('click', async () => {
  const skillsArray = skills.value.split(',').map(skill => skill.trim());
  
  await db.collection('users').doc(auth.currentUser.uid).update({
    displayName: displayName.value,
    bio: bio.value,
    skills: skillsArray,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  });
  
  alert('Profile updated successfully!');
});

const loadPortfolio = async () => {
  const snapshot = await db.collection('portfolio')
    .where('userId', '==', auth.currentUser.uid)
    .orderBy('createdAt', 'desc')
    .get();
    
  portfolioGrid.innerHTML = '';
  
  snapshot.forEach(doc => {
    const item = doc.data();
    const portfolioItem = document.createElement('div');
    portfolioItem.className = 'portfolio-item';
    portfolioItem.innerHTML = `
      ${item.type === 'image' ? `<img src="${item.url}">` : ''}
      ${item.type === 'audio' ? `<audio controls src="${item.url}"></audio>` : ''}
      <h3>${item.title}</h3>
      <p>${item.description}</p>
    `;
    portfolioGrid.appendChild(portfolioItem);
  });
};

portfolioUpload.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (file) {
    const fileType = file.type.split('/')[0];
    const storageRef = storage.ref(`portfolio/${auth.currentUser.uid}/${Date.now()}_${file.name}`);
    
    await storageRef.put(file);
    const url = await storageRef.getDownloadURL();
    
    await db.collection('portfolio').add({
      userId: auth.currentUser.uid,
      url,
      type: fileType,
      title: file.name,
      description: '',
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    
    loadPortfolio();
  }
});

auth.onAuthStateChanged(user => {
  if (user) {
    db.collection('users').doc(user.uid).get().then(doc => {
      if (doc.exists) {
        const userData = doc.data();
        displayName.value = userData.displayName || '';
        bio.value = userData.bio || '';
        skills.value = userData.skills?.join(', ') || '';
        if (userData.profilePic) {
          profileAvatar.src = userData.profilePic;
        }
      }
    });
    
    loadPortfolio();
  }
});