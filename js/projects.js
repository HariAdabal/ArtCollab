document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const createProjectBtn = document.getElementById('create-project');
    const projectModal = document.getElementById('project-modal');
    const closeBtns = document.querySelectorAll('.close');
    const projectForm = document.getElementById('project-form');
    const projectTitle = document.getElementById('project-title');
    const projectDesc = document.getElementById('project-desc');
    const projectsList = document.getElementById('projects-list');
    const submitBtn = document.querySelector('#project-form .btn-primary');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');

    // Modal Functions
    function openModal() {
        projectModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        projectModal.classList.add('hidden');
        document.body.style.overflow = '';
        projectForm.reset();
    }

    // Event Listeners
    createProjectBtn.addEventListener('click', openModal);
    
    closeBtns.forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    // Close modal when clicking outside
    projectModal.addEventListener('click', function(e) {
        if (e.target === projectModal) {
            closeModal();
        }
    });

    // Form Submission
    projectForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Show loading state
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');
        submitBtn.disabled = true;
        
        try {
            const title = projectTitle.value.trim();
            const description = projectDesc.value.trim();
            
            if (!title) {
                throw new Error('Project title is required');
            }
            
            // Get current user
            const user = auth.currentUser;
            if (!user) {
                throw new Error('User not authenticated');
            }
            
            // Create project data
            const projectData = {
                title,
                description,
                creator: user.uid,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                status: 'active'
            };
            
            // Add to Firestore
            await db.collection('projects').add(projectData);
            
            // Close modal and refresh projects
            closeModal();
            loadProjects();
            
            // Show success message
            alert('Project created successfully!');
            
        } catch (error) {
            console.error('Error creating project:', error);
            alert('Error: ' + error.message);
        } finally {
            // Reset button state
            btnText.classList.remove('hidden');
            btnLoader.classList.add('hidden');
            submitBtn.disabled = false;
        }
    });

    // Load Projects
    async function loadProjects() {
        try {
            // Show loading state
            projectsList.innerHTML = '<div class="loading-state"><div class="spinner"></div><p>Loading projects...</p></div>';
            
            // Get current user
            const user = auth.currentUser;
            if (!user) {
                throw new Error('User not authenticated');
            }
            
            // Query projects where user is creator
            const querySnapshot = await db.collection('projects')
                .where('creator', '==', user.uid)
                .orderBy('createdAt', 'desc')
                .get();
            
            // Clear loading state
            projectsList.innerHTML = '';
            
            if (querySnapshot.empty) {
                projectsList.innerHTML = `
                    <div class="empty-state">
                        <p>You don't have any projects yet</p>
                        <button id="empty-create-project" class="btn btn-primary">
                            <i class="fas fa-plus"></i> Create Project
                        </button>
                    </div>
                `;
                
                document.getElementById('empty-create-project').addEventListener('click', openModal);
                return;
            }
            
            // Display projects
            querySnapshot.forEach(doc => {
                const project = doc.data();
                const projectCard = document.createElement('div');
                projectCard.className = 'project-card';
                projectCard.innerHTML = `
                    <div class="project-header">
                        <h3>${project.title}</h3>
                        <span class="project-status">${project.status}</span>
                    </div>
                    <p>${project.description || 'No description'}</p>
                    <div class="project-meta">
                        <small>Created: ${formatDate(project.createdAt?.toDate())}</small>
                    </div>
                `;
                projectsList.appendChild(projectCard);
            });
            
        } catch (error) {
            console.error('Error loading projects:', error);
            projectsList.innerHTML = `
                <div class="error-state">
                    <p>Failed to load projects: ${error.message}</p>
                    <button class="btn btn-primary" onclick="loadProjects()">Retry</button>
                </div>
            `;
        }
    }

    // Format date
    function formatDate(date) {
        if (!date) return 'Unknown date';
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    // Check auth state and load projects
    auth.onAuthStateChanged(user => {
        if (user) {
            loadProjects();
        } else {
            projectsList.innerHTML = `
                <div class="auth-required">
                    <p>Please sign in to view your projects</p>
                    <a href="auth.html" class="btn btn-primary">Sign In</a>
                </div>
            `;
        }
    });
});