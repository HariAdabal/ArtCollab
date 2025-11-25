document.addEventListener('DOMContentLoaded', () => {
    console.log("Script loaded"); // Debug 1
    
    // DOM Elements
    const modal = document.getElementById('upload-modal');
    const openBtn = document.getElementById('upload-artwork');
    const emptyUploadBtn = document.getElementById('empty-upload-btn');
    const closeBtns = document.querySelectorAll('.close, .modal-overlay');
    const descTextarea = document.getElementById('artwork-desc');
    const charCounter = document.getElementById('desc-counter');
    const fileInput = document.getElementById('artwork-file');
    const fileNameDisplay = document.getElementById('file-name-display');
    const artworkForm = document.getElementById('artwork-form');
    const artworksGrid = document.getElementById('my-artworks');
    const emptyState = document.querySelector('.empty-state');

    console.log("Elements:", { // Debug 2
        modal, openBtn, artworksGrid, emptyState
    });

    // Modal Functions
    const openModal = () => {
        console.log("Opening modal"); // Debug 3
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        document.getElementById('artwork-title').focus();
    };

    const closeModal = () => {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    };

    // Create artwork card
    const createArtworkCard = (artwork) => {
        console.log("Creating card for:", artwork); // Debug 4
        const card = document.createElement('div');
        card.className = 'artwork-card';
        card.innerHTML = `
            <div class="artwork-header">
                <h3>${artwork.title}</h3>
                <span class="category-badge">${artwork.category}</span>
            </div>
            <div class="artwork-meta">
                <p><strong>File:</strong> ${artwork.fileName}</p>
                <p><strong>Size:</strong> ${artwork.fileSize}</p>
                <p><strong>Type:</strong> ${artwork.type.split('/')[0]}</p>
                <p><strong>Uploaded:</strong> ${artwork.uploadedAt}</p>
            </div>
            <div class="artwork-desc">
                <p>${artwork.description || 'No description provided'}</p>
            </div>
            ${artwork.tags.length ? `
            <div class="artwork-tags">
                ${artwork.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
            ` : ''}
        `;
        return card;
    };

    // Add artwork to dashboard
    const addArtworkToDashboard = (artwork) => {
        console.log("Adding to dashboard:", artwork); // Debug 5
        
        if (emptyState && emptyState.classList.contains('hidden') === false) {
            console.log("Hiding empty state"); // Debug 6
            emptyState.classList.add('hidden');
        }
        
        const card = createArtworkCard(artwork);
        console.log("Created card:", card); // Debug 7
        
        // Clear any existing empty message if present
        if (artworksGrid.querySelector('.empty-state')) {
            artworksGrid.innerHTML = '';
        }
        
        artworksGrid.prepend(card);
        console.log("Card added to grid"); // Debug 8
    };

    // Form submission handler
    const handleFormSubmit = async (e) => {
        e.preventDefault();
        console.log("Form submitted"); // Debug 9
        
        const submitBtn = document.getElementById('submit-artwork');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoader = submitBtn.querySelector('.btn-loader');
        
        // Show loading state
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');
        submitBtn.disabled = true;
        
        try {
            const file = fileInput.files[0];
            const title = document.getElementById('artwork-title').value;
            const description = document.getElementById('artwork-desc').value;
            const category = document.getElementById('artwork-category').value;
            const tags = document.getElementById('artwork-tags').value.split(',').map(tag => tag.trim());
            
            // Create artwork object
            const artwork = {
                title,
                description,
                category,
                tags,
                fileName: file.name,
                fileSize: (file.size / 1024).toFixed(2) + ' KB',
                uploadedAt: new Date().toLocaleString(),
                type: file.type
            };
            
            console.log("Artwork data:", artwork); // Debug 10
            
            // Add to dashboard immediately
            addArtworkToDashboard(artwork);
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // On success
            closeModal();
            artworkForm.reset();
            if (fileNameDisplay) fileNameDisplay.classList.add('hidden');
            
        } catch (error) {
            console.error('Upload error:', error);
            alert('Failed to upload artwork');
        } finally {
            // Reset button state
            btnText.classList.remove('hidden');
            btnLoader.classList.add('hidden');
            submitBtn.disabled = false;
        }
    };

    // Initialize event listeners
    const setupEventListeners = () => {
        console.log("Setting up event listeners"); // Debug 11
        
        // Modal buttons
        if (openBtn) openBtn.addEventListener('click', openModal);
        if (emptyUploadBtn) emptyUploadBtn.addEventListener('click', openModal);
        
        // Close buttons
        closeBtns.forEach(btn => {
            btn.addEventListener('click', closeModal);
        });

        // Form submission
        if (artworkForm) {
            artworkForm.addEventListener('submit', handleFormSubmit);
        }

        // File input
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    fileNameDisplay.textContent = `Selected: ${file.name}`;
                    fileNameDisplay.classList.remove('hidden');
                } else {
                    fileNameDisplay.textContent = '';
                    fileNameDisplay.classList.add('hidden');
                }
            });
        }

        // Description counter
        if (descTextarea) {
            descTextarea.addEventListener('input', () => {
                const remaining = 500 - descTextarea.value.length;
                if (charCounter) charCounter.textContent = remaining;
            });
        }
    };

    // Initialize
    setupEventListeners();
    console.log("Initialization complete"); // Debug 12
});