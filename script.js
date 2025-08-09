/* ========================================
   BUSINESS MANAGEMENT DASHBOARD - JAVASCRIPT
   ========================================
   
   This JavaScript file handles all the interactive functionality:
   
   1. DATA STORAGE - Where we keep all product information
   2. DASHBOARD NAVIGATION - Managing sections and navigation
   3. SEARCH FUNCTIONALITY - Finding products by name/code
   4. IMPORT FUNCTIONALITY - Adding new data from Excel
   5. DATA MANAGEMENT - Displaying and managing data
   6. USER INTERFACE - Making everything work smoothly
   7. UTILITY FUNCTIONS - Helper functions
   
   Even if you don't know coding, the comments explain what each part does!
*/

/* ========================================
   1. DATA STORAGE - Where we store all product information
   ======================================== */

// This array will hold all our product data
let productDatabase = [];

// This keeps track of what columns we have in our data
let dataColumns = [];

// Marketplace data storage
let marketplaceGroups = [];
let currentUploadedImages = [];
let currentGroupColumns = [];

// Load static data from data.js file (if available)
function loadStaticData() {
    if (window.DASHBOARD_DATA) {
        productDatabase = [...window.DASHBOARD_DATA.productDatabase];
        dataColumns = [...window.DASHBOARD_DATA.dataColumns];
        showMessage(`📊 Loaded ${productDatabase.length} products from static data file`, 'info');
        return true;
    }
    return false;
}

// Load marketplace static data from marketplace-data.js file (if available)
function loadMarketplaceStaticData() {
    if (window.MARKETPLACE_DATA) {
        marketplaceGroups = [...window.MARKETPLACE_DATA.marketplaceGroups];
        window.MARKETPLACE_SOURCE = 'static';

        return true;
    }
    return false;
}

// Reload static data (refresh from data.js file)
function reloadStaticData() {
    try {
        showLoading();
        
        // Check if static data is available
        if (!window.DASHBOARD_DATA) {
            showMessage('❌ No static data file found! Make sure data.js is loaded.', 'error');
            hideLoading();
            return;
        }
        
        // Clear current data
        productDatabase = [];
        dataColumns = [];
        
        // Reload from static data
        productDatabase = [...window.DASHBOARD_DATA.productDatabase];
        dataColumns = [...window.DASHBOARD_DATA.dataColumns];
        
        // Update display
        updateDataDisplay();
        clearSearch();
        
        // Show success message
        showMessage(`🔄 Reloaded ${productDatabase.length} products from static data file!`, 'success');
        
        // Update save status
        updateSaveStatus('loaded');
        
    } catch (error) {
        showMessage(`Error reloading data: ${error.message}`, 'error');
    } finally {
        hideLoading();
    }
}

/* ========================================
   2. DASHBOARD NAVIGATION - Managing sections and navigation
   ======================================== */

// Current active section
let currentSection = 'home';

// Wait for the page to fully load before running our code
document.addEventListener('DOMContentLoaded', function() {

    
    // Initialize the system
    initializeSystem();
});

function initializeSystem() {
    // Load static data first
    const hasStaticData = loadStaticData();
    
    // Set up all our event listeners (what happens when users click things)
    setupEventListeners();
    
    // Initialize navigation
    setupNavigation();
    
    // Display the current data
    updateDataDisplay();
    
    // Start the clock
    updateClock();
    setInterval(updateClock, 1000);
    
    // Show welcome message
    if (hasStaticData) {
        showMessage('Dashboard ready! Static data loaded automatically.', 'success');
    } else {
        showMessage('Dashboard ready! Import your data to get started.', 'info');
    }
}

function setupNavigation() {
    // Set up menu item clicks
    const menuItems = document.querySelectorAll('.menu-item:not(.disabled)');
    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            if (section) {
                navigateToSection(section);
            }
        });
    });
    
    // Set up mobile menu toggle
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', toggleMobileMenu);
    }
    
    // Set up sidebar toggle
    const sidebarToggle = document.getElementById('sidebarToggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', toggleSidebar);
    }
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', function(e) {
        const sidebar = document.querySelector('.sidebar');
        const mobileToggle = document.getElementById('mobileMenuToggle');
        
        if (window.innerWidth <= 768 && 
            !sidebar.contains(e.target) && 
            !mobileToggle.contains(e.target)) {
            sidebar.classList.remove('active');
        }
    });
}

function navigateToSection(sectionName) {
    // Update current section
    currentSection = sectionName;
    
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update menu items
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.classList.remove('active');
        if (item.dataset.section === sectionName) {
            item.classList.add('active');
        }
    });
    
    // Update page title
    updatePageTitle(sectionName);
    
    // Close mobile menu if open
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.remove('active');
    
    // Perform section-specific actions
    switch(sectionName) {
        case 'home':
            updateDashboardStats();
            break;
        case 'product-codes':
            // Already handled by existing code
            break;
        case 'marketplace':
            setupMarketplaceSection();
            break;
        default:
            // Future sections can be handled here
            break;
    }
}

function updatePageTitle(sectionName) {
    const pageTitle = document.getElementById('pageTitle');
    const titles = {
        'home': 'Dashboard Home',
        'product-codes': 'Product Code Migration',
        'marketplace': 'Find Marketplace Code',
        'catalog': 'Product Catalog',
        'analytics': 'Business Analytics',
        'reports': 'Reports',
        'customers': 'Customer Management',
        'settings': 'Settings',
        'help': 'Help & Support'
    };
    
    pageTitle.textContent = titles[sectionName] || 'Dashboard';
}

function updateDashboardStats() {
    // Update product count in dashboard
    const productCountElement = document.getElementById('productCount');
    if (productCountElement) {
        productCountElement.textContent = productDatabase.length;
    }
}

function toggleMobileMenu() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('active');
}

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('collapsed');
}

function updateClock() {
    const clockElement = document.getElementById('currentTime');
    if (clockElement) {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { 
            hour12: true,
            hour: 'numeric',
            minute: '2-digit'
        });
        const dateString = now.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
        clockElement.textContent = `${dateString}, ${timeString}`;
    }
}

/* ========================================
   3. SEARCH FUNCTIONALITY - Finding products
   ======================================== */

function setupEventListeners() {
    // SEARCH FUNCTIONALITY
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearch');
    
    // When user types in search box
    searchInput.addEventListener('input', handleSearch);
    
    // When user clicks clear search button
    clearSearchBtn.addEventListener('click', clearSearch);
    
    // IMPORT FUNCTIONALITY
    const importBtn = document.getElementById('importDataBtn');
    const clearAndImportBtn = document.getElementById('clearAndImportBtn');
    const closeModalBtn = document.getElementById('closeModal');
    const cancelImportBtn = document.getElementById('cancelImport');
    const confirmImportBtn = document.getElementById('confirmImport');
    const addColumnBtn = document.getElementById('addColumn');
    const pasteArea = document.getElementById('pasteArea');
    
    importBtn.addEventListener('click', openImportModal);
    clearAndImportBtn.addEventListener('click', openClearAndImportModal);
    closeModalBtn.addEventListener('click', closeImportModal);
    cancelImportBtn.addEventListener('click', closeImportModal);
    confirmImportBtn.addEventListener('click', confirmImport);
    addColumnBtn.addEventListener('click', addNewColumn);
    pasteArea.addEventListener('input', handlePasteData);
    
    // DATA MANAGEMENT
    const saveToFileBtn = document.getElementById('saveToFile');
    const loadFromFileBtn = document.getElementById('loadFromFile');
    const reloadStaticDataBtn = document.getElementById('reloadStaticData');
    const generateDataFileBtn = document.getElementById('generateDataFile');
    const exportBtn = document.getElementById('exportData');
    const clearAllBtn = document.getElementById('clearAllData');
    
    saveToFileBtn.addEventListener('click', saveDataToFile);
    loadFromFileBtn.addEventListener('click', loadDataFromFile);
    reloadStaticDataBtn.addEventListener('click', reloadStaticData);
    generateDataFileBtn.addEventListener('click', generateDataFile);
    exportBtn.addEventListener('click', exportData);
    clearAllBtn.addEventListener('click', clearAllData);
    
    // Click outside modal to close
    const modal = document.getElementById('importModal');
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeImportModal();
        }
    });
}

function handleSearch() {
    const searchTerm = document.getElementById('searchInput').value.trim().toLowerCase();
    const suggestionsContainer = document.getElementById('searchSuggestions');
    
    // If search is empty, hide suggestions
    if (searchTerm === '') {
        suggestionsContainer.style.display = 'none';
        hideSelectedProduct();
        return;
    }
    
    // Find matching products
    const matches = productDatabase.filter(product => {
        // Search in all fields of the product
        return Object.values(product).some(value => 
            value.toString().toLowerCase().includes(searchTerm)
        );
    });
    
    // Show suggestions
    displaySearchSuggestions(matches);
}

function displaySearchSuggestions(matches) {
    const suggestionsContainer = document.getElementById('searchSuggestions');
    
    if (matches.length === 0) {
        suggestionsContainer.innerHTML = `
            <div class="suggestion-item">
                <span>No products found. Try a different search term.</span>
            </div>
        `;
        suggestionsContainer.style.display = 'block';
        return;
    }
    
    // Create suggestion items
    let suggestionsHTML = '';
    matches.slice(0, 10).forEach(product => { // Show max 10 suggestions
        // Find the first and second columns to display as old → new
        const columns = Object.keys(product);
        const firstColumn = product[columns[0]] || 'N/A';
        const secondColumn = product[columns[1]] || 'N/A';
        const thirdColumn = product[columns[2]] || 'Product';
        
        suggestionsHTML += `
            <div class="suggestion-item" onclick="selectProduct(${productDatabase.indexOf(product)})">
                <div>
                    <strong>${firstColumn} → ${secondColumn}</strong>
                    <br>
                    <small style="color: #666;">${thirdColumn}</small>
                </div>
                <div style="color: #667eea; font-weight: 500;">
                    Select →
                </div>
            </div>
        `;
    });
    
    suggestionsContainer.innerHTML = suggestionsHTML;
    suggestionsContainer.style.display = 'block';
}

function selectProduct(index) {
    const product = productDatabase[index];
    
    // Hide suggestions
    document.getElementById('searchSuggestions').style.display = 'none';
    
    // Update search input with the first column value
    const columns = Object.keys(product);
    const firstColumnValue = product[columns[0]] || '';
    document.getElementById('searchInput').value = firstColumnValue;
    
    // Show selected product
    showSelectedProduct(product);
}

function showSelectedProduct(product) {
    const selectedProductDiv = document.getElementById('selectedProduct');
    const oldCodeDisplay = document.getElementById('oldCodeDisplay');
    const newCodeDisplay = document.getElementById('newCodeDisplay');
    const oldCodeLabel = document.getElementById('oldCodeLabel');
    const newCodeLabel = document.getElementById('newCodeLabel');
    const additionalInfo = document.getElementById('additionalInfo');
    
    // Get all columns
    const columns = Object.keys(product);
    const firstColumnValue = product[columns[0]] || 'N/A';
    const secondColumnValue = product[columns[1]] || 'N/A';
    
    // Update labels with actual column names
    const firstColumnName = columns[0] || 'Original';
    const secondColumnName = columns[1] || 'Updated';
    
    oldCodeLabel.textContent = firstColumnName + ':';
    newCodeLabel.textContent = secondColumnName + ':';
    
    oldCodeDisplay.textContent = firstColumnValue;
    newCodeDisplay.textContent = secondColumnValue;
    
    // Show additional information (columns 3, 4, 5, etc.)
    if (columns.length > 2) {
        let additionalHTML = `
            <h4><i class="fas fa-info-circle"></i> Additional Information</h4>
            <div class="info-grid">
        `;
        
        // Add all remaining columns
        for (let i = 2; i < columns.length; i++) {
            const columnName = columns[i];
            const columnValue = product[columnName] || 'N/A';
            
            additionalHTML += `
                <div class="info-item">
                    <label>${columnName}:</label>
                    <span>${columnValue}</span>
                </div>
            `;
        }
        
        additionalHTML += '</div>';
        additionalInfo.innerHTML = additionalHTML;
        additionalInfo.style.display = 'block';
    } else {
        additionalInfo.style.display = 'none';
    }
    
    // Set up copy button functionality
    setupCopyButtons(product);
    
    selectedProductDiv.style.display = 'block';
    
    // Scroll to show the selected product
    selectedProductDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Set up copy button functionality
function setupCopyButtons(product) {
    const columns = Object.keys(product);
    const copyOldCodeBtn = document.getElementById('copyOldCode');
    const copyNewCodeBtn = document.getElementById('copyNewCode');
    const copyAllInfoBtn = document.getElementById('copyAllInfo');
    const viewInTableBtn = document.getElementById('viewInTable');
    
    // Copy old code
    copyOldCodeBtn.onclick = () => {
        const oldCode = product[columns[0]] || '';
        copyToClipboard(oldCode, 'Old code copied!');
    };
    
    // Copy new code
    copyNewCodeBtn.onclick = () => {
        const newCode = product[columns[1]] || '';
        copyToClipboard(newCode, 'New code copied!');
    };
    
    // Copy all information
    copyAllInfoBtn.onclick = () => {
        let allInfo = '';
        columns.forEach(column => {
            allInfo += `${column}: ${product[column] || 'N/A'}\n`;
        });
        copyToClipboard(allInfo, 'All product information copied!');
    };
    
    // View in table (scroll to table and highlight row)
    viewInTableBtn.onclick = () => {
        navigateToSection('product-codes');
        setTimeout(() => {
            highlightProductInTable(product);
        }, 500);
    };
}

// Copy text to clipboard
async function copyToClipboard(text, successMessage) {
    try {
        await navigator.clipboard.writeText(text);
        showMessage(successMessage, 'success');
    } catch (error) {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showMessage(successMessage, 'success');
    }
}

// Highlight product in table
function highlightProductInTable(product) {
    const tableRows = document.querySelectorAll('#dataTable tbody tr');
    const firstColumnValue = product[Object.keys(product)[0]];
    
    tableRows.forEach(row => {
        const firstCell = row.querySelector('td');
        if (firstCell && firstCell.textContent.trim() === firstColumnValue) {
            // Scroll to the row
            row.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Highlight the row temporarily
            row.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
            row.style.color = 'white';
            row.style.transform = 'scale(1.02)';
            row.style.transition = 'all 0.3s ease';
            
            setTimeout(() => {
                row.style.background = '';
                row.style.color = '';
                row.style.transform = '';
            }, 3000);
        }
    });
}

function hideSelectedProduct() {
    document.getElementById('selectedProduct').style.display = 'none';
}

function clearSearch() {
    document.getElementById('searchInput').value = '';
    document.getElementById('searchSuggestions').style.display = 'none';
    hideSelectedProduct();
}

/* ========================================
   3.5. MARKETPLACE FUNCTIONALITY - Image upload and management
   ======================================== */

function setupMarketplaceSection() {
    // Set up event listeners for marketplace functionality
    setupMarketplaceEventListeners();
    
    // Display existing groups
    displayMarketplaceGroups();
    
    // Update marketplace stats
    updateMarketplaceStats();
}

// Resolve image src from local JSON entries
function getImageSrc(image) {
    if (!image) return '';
    
    // Prefer explicit fileUrl saved in JSON
    if (typeof image.fileUrl === 'string' && image.fileUrl.trim() !== '') {
        const u = image.fileUrl.trim().replace(/^\//, '');
        return u;
    }
    
    // Otherwise build from original file name under uploads/
    if (typeof image.name === 'string' && image.name.trim() !== '') {
        return `uploads/${image.name.trim()}`;
    }
    
    // Fallback to inline data if ever present
    if (image.data) return image.data;
    
    return '';
}

function setupMarketplaceEventListeners() {
    // Upload area and browse button
    const uploadArea = document.getElementById('uploadArea');
    const browseButton = document.getElementById('browseImages');
    const imageInput = document.getElementById('imageInput');
    
    // Group configuration
    const addColumnBtn = document.getElementById('addDescColumn');
    const saveGroupBtn = document.getElementById('saveGroup');
    const cancelGroupBtn = document.getElementById('cancelGroup');
    
    // View controls
    const gridViewBtn = document.getElementById('gridView');
    const listViewBtn = document.getElementById('listView');
    const marketplaceSearch = document.getElementById('marketplaceSearch');
    
    // Data management
    const exportMarketplaceBtn = document.getElementById('exportMarketplace');
    const importMarketplaceBtn = document.getElementById('importMarketplace');
    const clearMarketplaceBtn = document.getElementById('clearMarketplace');
    
    // Zoom modal
    const closeZoomModalBtn = document.getElementById('closeZoomModal');
    const downloadImageBtn = document.getElementById('downloadImage');
    const copyImageInfoBtn = document.getElementById('copyImageInfo');
    
    // Set up event listeners
    if (browseButton) browseButton.addEventListener('click', () => imageInput.click());
    if (imageInput) imageInput.addEventListener('change', handleImageSelection);
    if (uploadArea) {
        uploadArea.addEventListener('dragover', handleDragOver);
        uploadArea.addEventListener('drop', handleDrop);
        uploadArea.addEventListener('dragleave', handleDragLeave);
        uploadArea.addEventListener('click', () => imageInput.click());
    }
    
    if (addColumnBtn) addColumnBtn.addEventListener('click', addDescriptionColumn);
    if (saveGroupBtn) saveGroupBtn.addEventListener('click', saveGroup);
    if (cancelGroupBtn) cancelGroupBtn.addEventListener('click', cancelGroupCreation);
    
    // Add more images button
    const addMoreImagesBtn = document.getElementById('addMoreImages');
    const additionalImageInput = document.getElementById('additionalImageInput');
    
    if (addMoreImagesBtn) addMoreImagesBtn.addEventListener('click', () => {
        if (currentUploadedImages.length === 0) {
            showMessage('⚠️ Please upload some images first before adding more!', 'error');
            return;
        }
        additionalImageInput.click();
    });
    if (additionalImageInput) additionalImageInput.addEventListener('change', handleAdditionalImages);
    
    if (gridViewBtn) gridViewBtn.addEventListener('click', () => switchView('grid'));
    if (listViewBtn) listViewBtn.addEventListener('click', () => switchView('list'));
    if (marketplaceSearch) marketplaceSearch.addEventListener('input', searchMarketplace);
    
    if (exportMarketplaceBtn) exportMarketplaceBtn.addEventListener('click', exportMarketplaceData);
    if (importMarketplaceBtn) importMarketplaceBtn.addEventListener('click', importMarketplaceData);
    if (clearMarketplaceBtn) clearMarketplaceBtn.addEventListener('click', clearMarketplaceData);
    
    // New buttons
    const generateMarketplaceFileBtn = document.getElementById('generateMarketplaceDataFile');
    const reloadMarketplaceBtn = document.getElementById('reloadMarketplaceData');
    
    if (generateMarketplaceFileBtn) generateMarketplaceFileBtn.addEventListener('click', generateMarketplaceDataFile);
    if (reloadMarketplaceBtn) reloadMarketplaceBtn.addEventListener('click', reloadMarketplaceStaticData);
    
    if (closeZoomModalBtn) closeZoomModalBtn.addEventListener('click', closeImageZoom);
    if (downloadImageBtn) downloadImageBtn.addEventListener('click', downloadCurrentImage);
    if (copyImageInfoBtn) copyImageInfoBtn.addEventListener('click', copyCurrentImageInfo);
}

// Handle drag and drop
function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('dragover');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
    
    const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
    if (files.length > 0) {
        processSelectedImages(files);
    }
}

// Handle image selection
function handleImageSelection(e) {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
        processSelectedImages(files);
    }
}

// Handle additional images (add to existing group)
function handleAdditionalImages(e) {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
        processAdditionalImages(files);
    }
}

// Process selected images
function processSelectedImages(files) {
    currentUploadedImages = [];
    
    files.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            currentUploadedImages.push({
                id: Date.now() + index,
                name: file.name,
                size: file.size,
                data: e.target.result,
                descriptions: {}
            });
            
            // If all images are loaded, show configuration
            if (currentUploadedImages.length === files.length) {
                showGroupConfiguration();
            }
        };
        reader.readAsDataURL(file);
    });
    
    showMessage(`Processing ${files.length} images...`, 'info');
}

// Process additional images (add to existing group)
function processAdditionalImages(files) {
    const startingIndex = currentUploadedImages.length;
    
    files.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            currentUploadedImages.push({
                id: Date.now() + startingIndex + index,
                name: file.name,
                size: file.size,
                data: e.target.result,
                descriptions: {}
            });
            
            // If all new images are loaded, update the preview
            if (currentUploadedImages.length === startingIndex + files.length) {
                updateImagesPreview();
                showMessage(`✅ Added ${files.length} more images to the group! Total: ${currentUploadedImages.length} images`, 'success');
                
                // Update the button text to show total count
                const addMoreImagesBtn = document.getElementById('addMoreImages');
                if (addMoreImagesBtn) {
                    addMoreImagesBtn.innerHTML = `<i class="fas fa-images"></i> Add More Images (${currentUploadedImages.length} total)`;
                }
                
                // Clear the additional input for next use
                document.getElementById('additionalImageInput').value = '';
            }
        };
        reader.readAsDataURL(file);
    });
    
    showMessage(`Processing ${files.length} additional images...`, 'info');
}

// Show group configuration
function showGroupConfiguration() {
    const groupConfig = document.getElementById('groupConfig');
    groupConfig.style.display = 'block';
    
    // Initialize default columns
    currentGroupColumns = ['Product Name', 'Description', 'Price'];
    updateColumnsList();
    updateImagesPreview();
    
    // Show the "Add More Images" button now that we have images
    const addMoreImagesBtn = document.getElementById('addMoreImages');
    if (addMoreImagesBtn) {
        addMoreImagesBtn.style.display = 'flex';
        addMoreImagesBtn.innerHTML = `<i class="fas fa-images"></i> Add More Images (${currentUploadedImages.length} total)`;
    }
    
    // Scroll to configuration
    groupConfig.scrollIntoView({ behavior: 'smooth' });
}

// Add description column
function addDescriptionColumn() {
    const columnName = prompt('Enter column name:');
    if (columnName && columnName.trim()) {
        currentGroupColumns.push(columnName.trim());
        updateColumnsList();
        updateImagesPreview();
    }
}

// Update columns list
function updateColumnsList() {
    const columnsList = document.getElementById('columnsList');
    columnsList.innerHTML = '';
    
    currentGroupColumns.forEach((column, index) => {
        const columnDiv = document.createElement('div');
        columnDiv.className = 'column-input';
        columnDiv.innerHTML = `
            <input type="text" value="${column}" onchange="updateColumnName(${index}, this.value)">
            <button type="button" class="remove-column-btn" onclick="removeDescColumn(${index})">
                <i class="fas fa-trash"></i>
            </button>
        `;
        columnsList.appendChild(columnDiv);
    });
}

// Update column name
window.updateColumnName = function(index, newName) {
    if (newName.trim()) {
        currentGroupColumns[index] = newName.trim();
        updateImagesPreview();
    }
};

// Remove description column
window.removeDescColumn = function(index) {
    currentGroupColumns.splice(index, 1);
    updateColumnsList();
    updateImagesPreview();
};

// Update images preview
function updateImagesPreview() {
    const imagesPreview = document.getElementById('imagesPreview');
    imagesPreview.innerHTML = '';
    
    currentUploadedImages.forEach(image => {
        const imageDiv = document.createElement('div');
        imageDiv.className = 'image-item';
        
        // Initialize description rows if not exists
        if (!image.descriptionRows) {
            image.descriptionRows = [{}]; // Start with one empty row
        }
        
        // Generate rows for this specific image
        let descriptionRows = '';
        image.descriptionRows.forEach((row, rowIndex) => {
            let rowInputs = '';
            currentGroupColumns.forEach(column => {
                rowInputs += `
                    <div class="description-input">
                        <label>${column}:</label>
                        <div class="input-with-edit">
                            <input type="text" data-image-id="${image.id}" data-row="${rowIndex}" data-column="${column}" 
                                   value="${row[column] || ''}" 
                                   onchange="updateImageDescription(${image.id}, ${rowIndex}, '${column}', this.value)"
                                   placeholder="Enter ${column.toLowerCase()}...">
                            <button type="button" class="edit-field-btn" onclick="focusAndSelectInput(this)" title="Edit ${column}">
                                <i class="fas fa-edit"></i>
                            </button>
                        </div>
                    </div>
                `;
            });
            
            descriptionRows += `
                <div class="description-row">
                    <div class="row-header">
                        <span class="row-number">Row ${rowIndex + 1} - Product Information</span>
                        <button type="button" class="remove-row-btn" onclick="removeRowFromImage(${image.id}, ${rowIndex})" title="Remove this row">
                            <i class="fas fa-trash"></i> Remove
                        </button>
                    </div>
                    <div class="row-inputs">
                        ${rowInputs}
                    </div>
                </div>
            `;
        });
        
        imageDiv.innerHTML = `
            <div class="image-container">
                <img src="${image.data}" alt="${image.name}" class="image-thumbnail">
                <div class="zoom-icon" onclick="openConfigImageZoom('${image.id}')">
                    <i class="fas fa-search-plus"></i>
                </div>
            </div>
            <div class="image-details">
                <div class="image-header">
                    <div class="image-name">${image.name}</div>
                    <button type="button" class="add-row-btn" onclick="addRowToImage(${image.id})" title="Add new row to this image">
                        <i class="fas fa-plus"></i> Add Row
                    </button>
                </div>
                <div class="description-rows">
                    ${descriptionRows}
                </div>
            </div>
        `;
        
        imagesPreview.appendChild(imageDiv);
    });
}

// Update image description
window.updateImageDescription = function(imageId, rowIndex, column, value) {
    const image = currentUploadedImages.find(img => img.id === imageId);
    if (image) {
        if (!image.descriptionRows) {
            image.descriptionRows = [];
        }
        if (!image.descriptionRows[rowIndex]) {
            image.descriptionRows[rowIndex] = {};
        }
        image.descriptionRows[rowIndex][column] = value;
    }
};

// Add new row to specific image
window.addRowToImage = function(imageId) {
    const image = currentUploadedImages.find(img => img.id === imageId);
    if (image) {
        if (!image.descriptionRows) {
            image.descriptionRows = [];
        }
        image.descriptionRows.push({});
        updateImagesPreview();
        showMessage(`✅ Added Row ${image.descriptionRows.length} with Product Name, Description, and Price fields`, 'success');
    }
};

// Focus and select input when edit button is clicked
window.focusAndSelectInput = function(button) {
    const inputElement = button.previousElementSibling;
    if (inputElement && inputElement.tagName === 'INPUT') {
        inputElement.focus();
        inputElement.select();
        
        // Add visual feedback with enhanced styling
        inputElement.style.borderColor = '#667eea';
        inputElement.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.15)';
        inputElement.style.background = '#ffffff';
        inputElement.style.transform = 'scale(1.02)';
        
        // Show edit notification
        showMessage(`📝 Editing ${inputElement.placeholder.replace('Enter ', '').replace('...', '')}`, 'info');
        
        // Remove visual feedback after editing
        setTimeout(() => {
            inputElement.style.borderColor = '';
            inputElement.style.boxShadow = '';
            inputElement.style.background = '';
            inputElement.style.transform = '';
        }, 3000);
    }
};

// Remove row from specific image
window.removeRowFromImage = function(imageId, rowIndex) {
    const image = currentUploadedImages.find(img => img.id === imageId);
    if (image && image.descriptionRows) {
        image.descriptionRows.splice(rowIndex, 1);
        updateImagesPreview();
        showMessage(`Removed row from ${image.name}`, 'info');
    }
};

// Save group
async function saveGroup() {
    // Make sure the group config section is visible
    const groupConfig = document.getElementById('groupConfig');
    if (groupConfig && groupConfig.style.display === 'none') {
        showGroupConfiguration();
        showMessage('Please configure your group first!', 'error');
        return;
    }

    const groupNameInput = document.getElementById('groupName');
    const groupName = groupNameInput ? groupNameInput.value.trim() : '';
    
    if (!groupName) {
        // Show error message
        showMessage('Please enter a group name!', 'error');
        
        // Highlight the group name input field
        if (groupNameInput) {
            groupNameInput.classList.add('input-error');
            groupNameInput.focus();
            
            // Create a floating error message
            const errorMsg = document.createElement('div');
            errorMsg.className = 'floating-error';
            errorMsg.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please enter a group name!';
            
            // Scroll to group name input
            groupNameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Add to document
            document.body.appendChild(errorMsg);
            
            setTimeout(() => {
                if (document.body.contains(errorMsg)) {
                    document.body.removeChild(errorMsg);
                }
                groupNameInput.classList.remove('input-error');
            }, 5000);
        }
        return;
    }
    
    if (currentUploadedImages.length === 0) {
        // Show error message
        showMessage('Please upload some images first!', 'error');
        
        // Create a floating error message
        const errorMsg = document.createElement('div');
        errorMsg.className = 'floating-error';
        errorMsg.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please upload some images first!';
        document.body.appendChild(errorMsg);
        
        // Scroll to upload area
        const uploadArea = document.getElementById('uploadArea');
        if (uploadArea) {
            uploadArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
            uploadArea.classList.add('input-error');
        }
        
        // Remove error message after 5 seconds
        setTimeout(() => {
            if (document.body.contains(errorMsg)) {
                document.body.removeChild(errorMsg);
            }
            if (uploadArea) {
                uploadArea.classList.remove('input-error');
            }
        }, 5000);
        
        return;
    }
    
    // Build persistent descriptions for each image from the first filled row
    const imagesWithDescriptions = currentUploadedImages.map((img) => {
        const descriptions = {};
        const rows = Array.isArray(img.descriptionRows) ? img.descriptionRows : [];
        const selectedRow = rows.find((r) => r && Object.values(r).some((v) => (v ?? '').toString().trim() !== '')) || rows[0] || {};
        currentGroupColumns.forEach((col) => {
            const value = selectedRow && selectedRow[col] ? selectedRow[col] : '';
            descriptions[col] = value;
        });
        return { ...img, descriptions };
    });
    
    let newGroup = {
        id: Date.now(),
        name: groupName,
        created: new Date().toISOString(),
        columns: [...currentGroupColumns],
        images: imagesWithDescriptions
    };


    
    marketplaceGroups.push(newGroup);
    
    // Clear current state
    clearGroupCreation();
    
    // Update display
    displayMarketplaceGroups();
    updateMarketplaceStats();
    
    // Save to storage (browser fallback)
    saveMarketplaceData();
    
    showMessage(`✅ Group "${groupName}" saved with ${currentUploadedImages.length} images!`, 'success');
}

// Cancel group creation
function cancelGroupCreation() {
    clearGroupCreation();
}

function clearGroupCreation() {
    // Clear data
    currentUploadedImages = [];
    currentGroupColumns = [];
    
    // Reset form
    document.getElementById('groupName').value = '';
    document.getElementById('groupConfig').style.display = 'none';
    document.getElementById('imageInput').value = '';
    
    // Hide the "Add More Images" button
    const addMoreImagesBtn = document.getElementById('addMoreImages');
    if (addMoreImagesBtn) {
        addMoreImagesBtn.style.display = 'none';
    }
    
    // Remove dragover class
    document.getElementById('uploadArea').classList.remove('dragover');
}

// Display marketplace groups (optionally render a provided list)
function displayMarketplaceGroups(groupsToRender) {
    const groups = Array.isArray(groupsToRender) ? groupsToRender : marketplaceGroups;
    const groupsContainer = document.getElementById('groupsContainer');
    
    if (!groups || groups.length === 0) {
        groupsContainer.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #666; grid-column: 1 / -1;">
                <i class="fas fa-images" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.3;"></i>
                <h3>No groups found</h3>
                <p>Try a different search term or add a new group.</p>
            </div>
        `;
        return;
    }
    
    groupsContainer.innerHTML = '';
    
    groups.forEach(group => {
        const groupCard = createGroupCard(group);
        groupsContainer.appendChild(groupCard);
    });
}

// Create group card
function createGroupCard(group) {
    const card = document.createElement('div');
    card.className = 'group-card';
    
    // Create images grid
    let imagesGrid = '';
    group.images.slice(0, 4).forEach(image => {
        const src = getImageSrc(image);
        imagesGrid += `
            <div class="group-image-item" onclick="openImageZoom('${image.id}', '${group.id}')">
                <img src="${src}" alt="${image.name || ''}">
                <div class="zoom-icon">
                    <i class="fas fa-search-plus"></i>
                </div>
            </div>
        `;
    });
    
    // Create info rows
    let infoRows = '';
    if (group.images.length > 0 && group.columns.length > 0) {
        const firstImage = group.images[0];
        const rows = Array.isArray(firstImage.descriptionRows) ? firstImage.descriptionRows : [];
        // Summary: show first row values and rows count
        group.columns.slice(0, 3).forEach(column => {
            let value = firstImage.descriptions?.[column];
            if (value == null || value === '') {
                const firstRow = rows[0] || null;
                value = firstRow?.[column] ?? 'N/A';
            }
            if (value === '') value = 'N/A';
            infoRows += `
                <div class="info-row">
                    <span class="info-label">${column}:</span>
                    <span class="info-value">${value}</span>
                </div>
            `;
        });
        if (rows.length > 0) {
            infoRows += `
                <div class="info-row">
                    <span class="info-label">Rows:</span>
                    <span class="info-value">${rows.length}</span>
                </div>
            `;
        }
    }
    
    card.innerHTML = `
        <div class="group-header">
            <h4 class="group-name">${group.name}</h4>
            <span class="group-count">${group.images.length} images</span>
        </div>
        <div class="group-images">
            ${imagesGrid}
            ${group.images.length > 4 ? `<div style=\"display: flex; align-items: center; justify-content: center; background: #f1f5f9; color: #666;\">+${group.images.length - 4} more</div>` : ''}
        </div>
        <div class="group-info">
            ${infoRows}
        </div>
    `;
    
    return card;
}

// Open image zoom for configuration preview
window.openConfigImageZoom = function(imageId) {
    const image = currentUploadedImages.find(img => img.id == imageId);
    
    if (!image) return;
    
    const modal = document.getElementById('imageZoomModal');
    const zoomImage = document.getElementById('zoomImage');
    const zoomImageTitle = document.getElementById('zoomImageTitle');
    const zoomImageInfo = document.getElementById('zoomImageInfo');
    
    // Set image
    zoomImage.src = image.data;
    zoomImageTitle.textContent = image.name;
    
    // Set image info
    let infoHTML = `<h4>Image Information (Preview)</h4>`;
    
    if (image.descriptionRows && image.descriptionRows.length > 0) {
        image.descriptionRows.forEach((row, rowIndex) => {
            infoHTML += `<h5>Row ${rowIndex + 1}:</h5>`;
            currentGroupColumns.forEach(column => {
                const value = row[column] || 'Not filled yet';
                infoHTML += `
                    <div class="info-row">
                        <span class="info-label">${column}:</span>
                        <span class="info-value">${value}</span>
                    </div>
                `;
            });
        });
    } else {
        infoHTML += `<p>No description rows added yet.</p>`;
    }
    
    infoHTML += `
        <div class="info-row">
            <span class="info-label">File Size:</span>
            <span class="info-value">${(image.size / 1024).toFixed(1)} KB</span>
        </div>
        <div class="info-row">
            <span class="info-label">Status:</span>
            <span class="info-value">Being configured...</span>
        </div>
    `;
    
    zoomImageInfo.innerHTML = infoHTML;
    
    // Store current image for download/copy
    modal.dataset.currentImageId = imageId;
    modal.dataset.currentGroupId = 'preview';
    
    modal.style.display = 'flex';
};

// Open image zoom
window.openImageZoom = function(imageId, groupId) {
    const group = marketplaceGroups.find(g => g.id == groupId);
    const image = group?.images.find(img => img.id == imageId);
    
    if (!image) return;
    
    const modal = document.getElementById('imageZoomModal');
    const zoomImage = document.getElementById('zoomImage');
    const zoomImageTitle = document.getElementById('zoomImageTitle');
    const zoomImageInfo = document.getElementById('zoomImageInfo');
    
    // Set image with zoom functionality
    zoomImage.src = getImageSrc(image);
    zoomImageTitle.textContent = image.name;
    
    // Add zoom functionality to the image
    zoomImage.style.cursor = 'zoom-in';
    zoomImage.onclick = function() {
        toggleImageZoom(this);
    };
    
    // Set image info with detailed rows table
    let infoHTML = `<h4>Image Information</h4>`;
    
    // Show all description rows in a table format
    if (image.descriptionRows && image.descriptionRows.length > 0) {
        infoHTML += `
            <div style="margin-bottom: 20px;">
                <h5>Product Details (${image.descriptionRows.length} rows):</h5>
                <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
                    <thead>
                        <tr style="background: #f1f5f9;">
                            <th style="padding: 8px; border: 1px solid #e2e8f0; text-align: left; font-weight: 600;">Row</th>
        `;
        
        // Add column headers
        group.columns.forEach(column => {
            infoHTML += `<th style="padding: 8px; border: 1px solid #e2e8f0; text-align: left; font-weight: 600;">${column}</th>`;
        });
        
        infoHTML += `
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        // Add each row data
        image.descriptionRows.forEach((row, index) => {
            infoHTML += `
                <tr style="background: ${index % 2 === 0 ? '#ffffff' : '#f8fafc'};">
                    <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: 500; background: #e2e8f0;">${index + 1}</td>
            `;
            
            group.columns.forEach(column => {
                const value = row[column] || '-';
                infoHTML += `<td style="padding: 8px; border: 1px solid #e2e8f0;">${value}</td>`;
            });
            
            infoHTML += `</tr>`;
        });
        
        infoHTML += `
                    </tbody>
                </table>
            </div>
        `;
    } else if (image.descriptions) {
        // Fallback to descriptions if no rows
        infoHTML += `<div style="margin-bottom: 20px;">`;
        group.columns.forEach(column => {
            const value = image.descriptions[column] || 'N/A';
            infoHTML += `
                <div class="info-row">
                    <span class="info-label">${column}:</span>
                    <span class="info-value">${value}</span>
                </div>
            `;
        });
        infoHTML += `</div>`;
    }
    
    // Add metadata
    infoHTML += `
        <div style="border-top: 1px solid #e2e8f0; padding-top: 15px; margin-top: 15px;">
            <h5>File Information:</h5>
            <div class="info-row">
                <span class="info-label">Group:</span>
                <span class="info-value">${group.name}</span>
            </div>
            <div class="info-row">
                <span class="info-label">File Name:</span>
                <span class="info-value">${image.name}</span>
            </div>
            <div class="info-row">
                <span class="info-label">File Size:</span>
                <span class="info-value">${((image.size || 0) / 1024).toFixed(1)} KB</span>
            </div>
            <div class="info-row">
                <span class="info-label">Total Rows:</span>
                <span class="info-value">${image.descriptionRows ? image.descriptionRows.length : 0}</span>
            </div>
        </div>
    `;
    
    zoomImageInfo.innerHTML = infoHTML;
    
    // Store current image for download/copy
    modal.dataset.currentImageId = imageId;
    modal.dataset.currentGroupId = groupId;
    
    modal.style.display = 'flex';
};

// Toggle image zoom in modal
function toggleImageZoom(imageElement) {
    const isZoomed = imageElement.classList.contains('zoomed');
    
    if (isZoomed) {
        // Zoom out
        imageElement.classList.remove('zoomed');
        imageElement.style.cursor = 'zoom-in';
        imageElement.style.transform = 'scale(1)';
        imageElement.style.transition = 'transform 0.3s ease';
        imageElement.title = 'Click to zoom in';
    } else {
        // Zoom in
        imageElement.classList.add('zoomed');
        imageElement.style.cursor = 'zoom-out';
        imageElement.style.transform = 'scale(1.8)';
        imageElement.style.transition = 'transform 0.3s ease';
        imageElement.style.transformOrigin = 'center';
        imageElement.title = 'Click to zoom out';
    }
}

// Close image zoom
function closeImageZoom() {
    const modal = document.getElementById('imageZoomModal');
    const zoomImage = document.getElementById('zoomImage');
    
    // Reset zoom state
    zoomImage.classList.remove('zoomed');
    zoomImage.style.transform = 'scale(1)';
    zoomImage.style.cursor = 'zoom-in';
    
    modal.style.display = 'none';
}

// Switch view (grid/list)
function switchView(viewType) {
    const gridBtn = document.getElementById('gridView');
    const listBtn = document.getElementById('listView');
    const container = document.getElementById('groupsContainer');
    
    if (viewType === 'grid') {
        gridBtn.classList.add('active');
        listBtn.classList.remove('active');
        container.classList.remove('list-view');
    } else {
        listBtn.classList.add('active');
        gridBtn.classList.remove('active');
        container.classList.add('list-view');
    }
}

// Search marketplace
function searchMarketplace() {
    const input = document.getElementById('marketplaceSearch');
    const term = (input?.value || '').toLowerCase().trim();

    if (term === '') {
        // Reset view
        displayMarketplaceGroups(marketplaceGroups);
        updateMarketplaceStats();
        return;
    }

    const filtered = marketplaceGroups.filter(group => {
        // Match group name
        if ((group.name || '').toLowerCase().includes(term)) return true;
        // Match any image meta/description
        return (group.images || []).some(img => {
            // Check flattened descriptions
            const descValues = img.descriptions ? Object.values(img.descriptions) : [];
            if (descValues.some(v => (v ?? '').toString().toLowerCase().includes(term))) return true;
            // Check all rows/columns
            const rows = Array.isArray(img.descriptionRows) ? img.descriptionRows : [];
            for (const row of rows) {
                if (row && Object.values(row).some(v => (v ?? '').toString().toLowerCase().includes(term))) {
                    return true;
                }
            }
            // Check file name
            if ((img.name || '').toLowerCase().includes(term)) return true;
            return false;
        });
    });

    displayMarketplaceGroups(filtered);
    // Show matched count
    const countElement = document.getElementById('marketplaceCount');
    if (countElement) {
        countElement.textContent = `${filtered.length} of ${marketplaceGroups.length} groups matched`;
    }
}

// Update marketplace stats
function updateMarketplaceStats() {
    const countElement = document.getElementById('marketplaceCount');
    if (countElement) {
        countElement.textContent = `${marketplaceGroups.length} groups loaded`;
    }
}

// Data management functions
function exportMarketplaceData() {
    if (marketplaceGroups.length === 0) {
        showMessage('No marketplace data to export!', 'error');
        return;
    }
    
    try {
        const dataToExport = {
            marketplaceGroups: marketplaceGroups,
            exportDate: new Date().toISOString(),
            totalGroups: marketplaceGroups.length,
            totalImages: marketplaceGroups.reduce((sum, group) => sum + group.images.length, 0)
        };
        
        const jsonString = JSON.stringify(dataToExport, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `marketplace-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showMessage('✅ Marketplace data exported successfully!', 'success');
        
    } catch (error) {
        showMessage(`Error exporting data: ${error.message}`, 'error');
    }
}

function importMarketplaceData() {
    // Implementation for importing marketplace data
    showMessage('Import functionality coming soon!', 'info');
}

function clearMarketplaceData() {
    if (marketplaceGroups.length === 0) {
        showMessage('No data to clear!', 'error');
        return;
    }
    
    if (confirm(`Are you sure you want to delete all ${marketplaceGroups.length} groups? This cannot be undone!`)) {
        marketplaceGroups = [];
        displayMarketplaceGroups();
        updateMarketplaceStats();
        saveMarketplaceData();
        clearGroupCreation();
        showMessage('All marketplace data cleared successfully', 'success');
    }
}

// Download current image
function downloadCurrentImage() {
    const modal = document.getElementById('imageZoomModal');
    const imageId = modal.dataset.currentImageId;
    const groupId = modal.dataset.currentGroupId;
    
    const group = marketplaceGroups.find(g => g.id == groupId);
    const image = group?.images.find(img => img.id == imageId);
    
    if (image) {
        const a = document.createElement('a');
        a.href = image.data;
        a.download = image.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showMessage('Image downloaded!', 'success');
    }
}

// Copy current image info
function copyCurrentImageInfo() {
    const modal = document.getElementById('imageZoomModal');
    const imageId = modal.dataset.currentImageId;
    const groupId = modal.dataset.currentGroupId;
    
    const group = marketplaceGroups.find(g => g.id == groupId);
    const image = group?.images.find(img => img.id == imageId);
    
    if (image) {
        let infoText = `=== ${image.name} ===\n\n`;
        
        // Add all description rows in a structured format
        if (image.descriptionRows && image.descriptionRows.length > 0) {
            infoText += `PRODUCT DETAILS (${image.descriptionRows.length} rows):\n`;
            infoText += `${'='.repeat(50)}\n\n`;
            
            image.descriptionRows.forEach((row, index) => {
                infoText += `ROW ${index + 1}:\n`;
                group.columns.forEach(column => {
                    const value = row[column] || '-';
                    infoText += `  ${column}: ${value}\n`;
                });
                infoText += `\n`;
            });
        } else if (image.descriptions) {
            // Fallback to descriptions
            infoText += `PRODUCT DETAILS:\n`;
            infoText += `${'='.repeat(30)}\n`;
            group.columns.forEach(column => {
                infoText += `${column}: ${image.descriptions[column] || 'N/A'}\n`;
            });
            infoText += `\n`;
        }
        
        // Add file information
        infoText += `FILE INFORMATION:\n`;
        infoText += `${'='.repeat(30)}\n`;
        infoText += `Group: ${group.name}\n`;
        infoText += `File Name: ${image.name}\n`;
        infoText += `File Size: ${((image.size || 0) / 1024).toFixed(1)} KB\n`;
        infoText += `Total Rows: ${image.descriptionRows ? image.descriptionRows.length : 0}\n`;
        
        copyToClipboard(infoText, 'Complete image information copied!');
    }
}

// Save marketplace data - now uses browser storage for development persistence
function saveMarketplaceData() {
    try {
        const payload = {
            marketplaceGroups,
            lastSaved: new Date().toISOString(),
            version: '1.0'
        };
        localStorage.setItem('marketplaceGroups', JSON.stringify(payload));
        updateMarketplaceSaveStatus('Saved to browser');
    } catch (e) {
        console.warn('Could not save marketplace data to browser storage:', e);
        updateMarketplaceSaveStatus('Save failed');
    }
}

// Load marketplace data from browser storage (fallback during development)
function loadMarketplaceDataFromBrowser() {
    try {
        const raw = localStorage.getItem('marketplaceGroups');
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.marketplaceGroups)) {
            marketplaceGroups = parsed.marketplaceGroups;
            window.MARKETPLACE_SOURCE = 'browser';
            displayMarketplaceGroups();
            showMessage('📱 Loaded data from browser storage. Consider saving to local file for backup.', 'info');
            return true;
        }
    } catch (error) {
        console.warn('Could not load data from browser storage:', error);
    }
    return false;
}

// Generate marketplace data file for deployment
function generateMarketplaceDataFile() {
    if (marketplaceGroups.length === 0) {
        showMessage('❌ No marketplace data to generate! Please create some groups first.', 'error');
        return;
    }
    
    try {
        showLoading();
        
        const totalImages = marketplaceGroups.reduce((sum, group) => sum + group.images.length, 0);
        
        const marketplaceDataContent = `/* ========================================
   MARKETPLACE DATA FILE
   ======================================== */
window.MARKETPLACE_DATA = {
    marketplaceGroups: ${JSON.stringify(marketplaceGroups, null, 4)},
    lastUpdated: "${new Date().toISOString()}",
    version: "1.0",
    totalGroups: ${marketplaceGroups.length},
    totalImages: ${totalImages}
};

window.getMarketplaceData = function() { 
    return window.MARKETPLACE_DATA; 
};

console.log(\`🖼️ Marketplace data file loaded: \${window.MARKETPLACE_DATA.totalGroups} groups with \${window.MARKETPLACE_DATA.totalImages} images available\`);`;

        // Create and download the file
        const blob = new Blob([marketplaceDataContent], { type: 'application/javascript' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'marketplace-data.js';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        hideLoading();
        updateMarketplaceSaveStatus(`Generated: ${marketplaceGroups.length} groups, ${totalImages} images`);
        showMessage(`✅ Marketplace data file generated! 
        
📋 Next Steps:
1. Replace your marketplace-data.js file with downloaded version
2. Commit and push to GitHub
3. Vercel will auto-deploy with your photos!
4. Users will see data automatically when visiting site`, 'success');
        
    } catch (error) {
        hideLoading();
        showMessage(`❌ Error generating marketplace data file: ${error.message}`, 'error');
    }
}

// Reload marketplace data from static file
function reloadMarketplaceStaticData() {
    try {
        showLoading();
        
        // Check if marketplace static data is available
        if (!window.MARKETPLACE_DATA) {
            // Try browser storage instead
            if (loadMarketplaceDataFromBrowser()) {
                hideLoading();
                showMessage('📂 Loaded marketplace data from browser storage.', 'success');
                return;
            }
            showMessage('❌ No marketplace static data file found! Make sure marketplace-data.js is loaded.', 'error');
            hideLoading();
            return;
        }
        
        // Clear current marketplace data
        marketplaceGroups = [];
        
        // Reload from static data
        marketplaceGroups = [...window.MARKETPLACE_DATA.marketplaceGroups];
        
        // Update display
        displayMarketplaceGroups();
        updateMarketplaceStats();
        clearGroupCreation();
        
        hideLoading();
        showMessage(`📊 Loaded ${marketplaceGroups.length} marketplace groups from GitHub/Vercel deployment!`, 'success');
        updateMarketplaceSaveStatus('Loaded from deployment');
        
    } catch (error) {
        hideLoading();
        showMessage(`❌ Error reloading marketplace data: ${error.message}`, 'error');
    }
}

// Update marketplace save status
function updateMarketplaceSaveStatus(statusText) {
    const statusElement = document.getElementById('marketplaceSaveStatus');
    if (statusElement) {
        statusElement.innerHTML = `<i class="fas fa-info-circle"></i> ${statusText}`;
        
        // Auto-clear status after 5 seconds
        setTimeout(() => {
            statusElement.innerHTML = '<i class="fas fa-info-circle"></i> Ready';
        }, 5000);
    }
}

/* ========================================
   4. IMPORT FUNCTIONALITY - Adding new data from Excel
   ======================================== */

function openImportModal() {
    document.getElementById('importModal').style.display = 'flex';
    
    // Reset the modal
    document.getElementById('pasteArea').value = '';
    setupDefaultColumns();
    clearDataPreview();
}

function openClearAndImportModal() {
    // Clear all existing data first
    productDatabase = [];
    dataColumns = [];
    updateDataDisplay();
    
    // Then open import modal
    openImportModal();
    
    showMessage('🗑️ All data cleared. Ready for fresh import!', 'info');
}

function closeImportModal() {
    document.getElementById('importModal').style.display = 'none';
}

function setupDefaultColumns() {
    const columnConfig = document.getElementById('columnConfig');
    
    // Clear existing columns
    columnConfig.innerHTML = '';
    
    // Add default columns - but only the essential ones to start
    const defaultColumns = ['Old Code', 'New Code', 'Product Name'];
    
    defaultColumns.forEach((columnName, index) => {
        addColumnToConfig(columnName, index);
    });
}

function addColumnToConfig(columnName = '', index = null) {
    const columnConfig = document.getElementById('columnConfig');
    const columnIndex = index !== null ? index : columnConfig.children.length;
    
    const columnDiv = document.createElement('div');
    columnDiv.className = 'column-item';
    columnDiv.innerHTML = `
        <label>Column ${columnIndex + 1}:</label>
        <input type="text" 
               placeholder="Enter column name (e.g., Old Code, New Code)" 
               value="${columnName}"
               data-column-index="${columnIndex}">
        <button type="button" class="remove-column" onclick="removeColumn(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;
    
    columnConfig.appendChild(columnDiv);
}

function addNewColumn() {
    addColumnToConfig();
    updateDataPreview();
}

function removeColumn(button) {
    const columnItem = button.closest('.column-item');
    columnItem.remove();
    
    // Update column indices
    updateColumnIndices();
    updateDataPreview();
}

function updateColumnIndices() {
    const columnItems = document.querySelectorAll('.column-item');
    columnItems.forEach((item, index) => {
        const label = item.querySelector('label');
        const input = item.querySelector('input');
        
        label.textContent = `Column ${index + 1}:`;
        input.setAttribute('data-column-index', index);
    });
}

function handlePasteData() {
    // When user pastes data, automatically update the preview
    setTimeout(() => {
        updateDataPreview();
    }, 100);
}

function updateDataPreview() {
    const pasteArea = document.getElementById('pasteArea');
    const previewDiv = document.getElementById('dataPreview');
    const data = pasteArea.value.trim();
    
    if (data === '') {
        previewDiv.innerHTML = '<p style="color: #666;">Paste your data above to see preview...</p>';
        return;
    }
    
    try {
        // Parse the pasted data
        const parsedData = parseExcelData(data);
        const columnNames = getColumnNames();
        
        if (parsedData.length === 0) {
            previewDiv.innerHTML = '<p style="color: #e53e3e;">No valid data found. Make sure you copied data from Excel correctly.</p>';
            return;
        }
        
        // Create preview table
        let previewHTML = `
            <p style="color: #38a169; margin-bottom: 15px;">
                ✅ Found ${parsedData.length} rows of data
            </p>
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #f1f5f9;">
        `;
        
        columnNames.forEach(name => {
            previewHTML += `<th style="padding: 8px; border: 1px solid #e2e8f0; text-align: left;">${name}</th>`;
        });
        
        previewHTML += `
                    </tr>
                </thead>
                <tbody>
        `;
        
        // Show first 5 rows as preview
        parsedData.slice(0, 5).forEach(row => {
            previewHTML += '<tr>';
            columnNames.forEach((_, index) => {
                const cellData = row[index] || '';
                previewHTML += `<td style="padding: 8px; border: 1px solid #e2e8f0;">${cellData}</td>`;
            });
            previewHTML += '</tr>';
        });
        
        if (parsedData.length > 5) {
            previewHTML += `
                <tr>
                    <td colspan="${columnNames.length}" style="padding: 8px; text-align: center; color: #666; font-style: italic;">
                        ... and ${parsedData.length - 5} more rows
                    </td>
                </tr>
            `;
        }
        
        previewHTML += `
                </tbody>
            </table>
        `;
        
        previewDiv.innerHTML = previewHTML;
        
    } catch (error) {
        previewDiv.innerHTML = `<p style="color: #e53e3e;">Error parsing data: ${error.message}</p>`;
    }
}

function parseExcelData(data) {
    // Split into rows
    const rows = data.split('\n').filter(row => row.trim() !== '');
    
    // Parse each row (handle both tab and comma separation)
    const parsedRows = rows.map(row => {
        // First try tab separation (Excel default)
        let cells = row.split('\t');
        
        // If only one cell, try comma separation
        if (cells.length === 1) {
            cells = row.split(',');
        }
        
        // Clean up cells
        return cells.map(cell => cell.trim().replace(/^["']|["']$/g, ''));
    });
    
    return parsedRows;
}

function getColumnNames() {
    const columnInputs = document.querySelectorAll('#columnConfig input');
    return Array.from(columnInputs).map(input => input.value.trim() || `Column ${input.dataset.columnIndex + 1}`);
}

function confirmImport() {
    const pasteArea = document.getElementById('pasteArea');
    const data = pasteArea.value.trim();
    
    if (data === '') {
        showMessage('Please paste some data first!', 'error');
        return;
    }
    
    try {
        showLoading();
        
        // Parse data and get column names
        const parsedData = parseExcelData(data);
        const columnNames = getColumnNames();
        
        // Filter out empty column names
        const validColumnNames = columnNames.filter(name => name.trim() !== '');
        
        if (validColumnNames.length === 0) {
            showMessage('Please configure at least one column name!', 'error');
            hideLoading();
            return;
        }
        
        // Convert to objects - only use valid columns
        const newProducts = parsedData.map(row => {
            const product = {};
            validColumnNames.forEach((columnName, index) => {
                // Only add non-empty values
                const value = row[index] || '';
                if (value.trim() !== '') {
                    product[columnName] = value.trim();
                } else {
                    product[columnName] = ''; // Keep empty for consistency
                }
            });
            return product;
        });
        
        // Filter out completely empty products
        const validProducts = newProducts.filter(product => {
            return Object.values(product).some(value => value.trim() !== '');
        });
        
        if (validProducts.length === 0) {
            showMessage('No valid products found in the data!', 'error');
            hideLoading();
            return;
        }
        
        // IMPORTANT: Replace the entire database instead of adding to it
        // This prevents accumulating old columns and duplicate data
        productDatabase = validProducts;
        
        // Update columns list - only use the new columns
        dataColumns = validColumnNames;
        
        // Update display
        updateDataDisplay();
        
        // Auto-save to file
        autoSave();
        
        // Close modal
        closeImportModal();
        
        showMessage(`✅ Successfully imported ${validProducts.length} products with ${validColumnNames.length} columns!`, 'success');
        
    } catch (error) {
        showMessage(`Error importing data: ${error.message}`, 'error');
    } finally {
        hideLoading();
    }
}

function clearDataPreview() {
    document.getElementById('dataPreview').innerHTML = '<p style="color: #666;">Paste your data above to see preview...</p>';
}

/* ========================================
   5. DATA MANAGEMENT - Displaying and managing data
   ======================================== */

function updateDataDisplay() {
    updateDataCount();
    updateDataTable();
    updateDashboardStats(); // Update dashboard home stats
}

function updateDataCount() {
    const dataCount = document.getElementById('dataCount');
    dataCount.textContent = `${productDatabase.length} products loaded`;
}

function updateDataTable() {
    const table = document.getElementById('dataTable');
    const thead = table.querySelector('thead tr');
    const tbody = table.querySelector('tbody');
    
    // Clear existing content
    thead.innerHTML = '';
    tbody.innerHTML = '';
    
    if (productDatabase.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="100%" style="text-align: center; padding: 40px; color: #666;">
                    No data available. Click "Import New Data" to add products.
                </td>
            </tr>
        `;
        return;
    }
    
    // Create headers
    dataColumns.forEach(column => {
        const th = document.createElement('th');
        th.textContent = column;
        thead.appendChild(th);
    });
    
    // Add action column
    const actionTh = document.createElement('th');
    actionTh.textContent = 'Actions';
    actionTh.style.width = '100px';
    thead.appendChild(actionTh);
    
    // Create rows
    productDatabase.forEach((product, index) => {
        const tr = document.createElement('tr');
        
        // Add data cells
        dataColumns.forEach(column => {
            const td = document.createElement('td');
            td.textContent = product[column] || '';
            tr.appendChild(td);
        });
        
        // Add action cell
        const actionTd = document.createElement('td');
        actionTd.innerHTML = `
            <button onclick="deleteProduct(${index})" 
                    style="background: #fed7d7; color: #c53030; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;"
                    title="Delete this product">
                <i class="fas fa-trash"></i>
            </button>
        `;
        tr.appendChild(actionTd);
        
        tbody.appendChild(tr);
    });
}

function deleteProduct(index) {
    if (confirm('Are you sure you want to delete this product?')) {
        productDatabase.splice(index, 1);
        updateDataDisplay();
        autoSave();
        showMessage('Product deleted successfully', 'success');
    }
}

function generateDataFile() {
    if (productDatabase.length === 0) {
        showMessage('No data to generate file! Import some data first.', 'error');
        return;
    }
    
    try {
        // Generate the JavaScript code for data.js file
        const dataFileContent = `/* ========================================
   DASHBOARD DATA FILE
   ========================================
   
   This file contains all your product data that will be deployed with your website.
   When you deploy your site, this data will be available to all users automatically.
   
   Generated on: ${new Date().toLocaleString()}
   Total products: ${productDatabase.length}
*/

// Main product database - this gets loaded automatically when the site opens
window.DASHBOARD_DATA = {
    productDatabase: ${JSON.stringify(productDatabase, null, 8)},
    
    dataColumns: ${JSON.stringify(dataColumns, null, 4)},
    
    // Metadata
    lastUpdated: "${new Date().toISOString()}",
    version: "1.0",
    totalProducts: ${productDatabase.length}
};

// Function to get the current data
window.getStaticData = function() {
    return window.DASHBOARD_DATA;
};

console.log(\`📊 Static data file loaded: \${window.DASHBOARD_DATA.totalProducts} products available\`);`;

        // Create and download the data.js file
        const blob = new Blob([dataFileContent], { type: 'text/javascript' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'data.js';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showMessage(`✅ Generated data.js file with ${productDatabase.length} products! Replace your existing data.js file and deploy.`, 'success');
        
    } catch (error) {
        showMessage(`Error generating data file: ${error.message}`, 'error');
    }
}

function exportData() {
    if (productDatabase.length === 0) {
        showMessage('No data to export!', 'error');
        return;
    }
    
    try {
        // Create CSV content
        let csvContent = '';
        
        // Add headers
        csvContent += dataColumns.join(',') + '\n';
        
        // Add data rows
        productDatabase.forEach(product => {
            const row = dataColumns.map(column => {
                const value = product[column] || '';
                // Escape commas and quotes
                return `"${value.toString().replace(/"/g, '""')}"`;
            });
            csvContent += row.join(',') + '\n';
        });
        
        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `product_codes_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showMessage('✅ Data exported successfully!', 'success');
        
    } catch (error) {
        showMessage(`Error exporting data: ${error.message}`, 'error');
    }
}

function clearAllData() {
    if (productDatabase.length === 0) {
        showMessage('No data to clear!', 'error');
        return;
    }
    
    if (confirm(`Are you sure you want to delete all ${productDatabase.length} products? This cannot be undone!`)) {
        productDatabase = [];
        dataColumns = ["Old Code", "New Code", "Product Name", "Category"];
        fileHandle = null; // Clear file handle so user can choose new location
        updateDataDisplay();
        clearSearch();
        autoSave();
        showMessage('All data cleared successfully', 'success');
    }
}

/* ========================================
   6. USER INTERFACE - Making everything work smoothly
   ======================================== */

function showLoading() {
    document.getElementById('loadingIndicator').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loadingIndicator').style.display = 'none';
}

function showMessage(text, type = 'info') {
    const messageContainer = document.getElementById('messageContainer');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `
        <span>${text}</span>
        <button onclick="this.parentElement.remove()" style="background: none; border: none; color: white; margin-left: 10px; cursor: pointer;">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    messageContainer.appendChild(messageDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentElement) {
            messageDiv.remove();
        }
    }, 5000);
}

/* ========================================
   7. UTILITY FUNCTIONS - Helper functions
   ======================================== */

// Local file storage variables
let fileHandle = null;
let autoSaveEnabled = true;

// Function to save data to local JSON file
async function saveDataToFile() {
    try {
        const dataToSave = {
            productDatabase: productDatabase,
            dataColumns: dataColumns,
            lastUpdated: new Date().toISOString(),
            version: '1.0'
        };
        
        const jsonString = JSON.stringify(dataToSave, null, 2);
        
        if (!fileHandle) {
            // First time - let user choose location
            const options = {
                types: [{
                    description: 'Dashboard Data',
                    accept: { 'application/json': ['.json'] }
                }],
                suggestedName: 'dashboard-data.json'
            };
            
            fileHandle = await window.showSaveFilePicker(options);
        }
        
        const writable = await fileHandle.createWritable();
        await writable.write(jsonString);
        await writable.close();
        
        showMessage('💾 Data saved to local file successfully!', 'success');
        updateSaveStatus('saved');
        
    } catch (error) {
        if (error.name !== 'AbortError') {
            console.error('Error saving to file:', error);
            showMessage('❌ Error saving to file. Using browser storage as backup.', 'error');
            // Fallback to browser storage
            saveDataToBrowserStorage();
        }
    }
}

// Function to load data from local JSON file
async function loadDataFromFile() {
    try {
        const [fileHandle] = await window.showOpenFilePicker({
            types: [{
                description: 'Dashboard Data',
                accept: { 'application/json': ['.json'] }
            }]
        });
        
        const file = await fileHandle.getFile();
        const contents = await file.text();
        const data = JSON.parse(contents);
        
        if (data.productDatabase && data.dataColumns) {
            productDatabase = data.productDatabase;
            dataColumns = data.dataColumns;
            
            // Store the file handle for future saves
            window.fileHandle = fileHandle;
            
            updateDataDisplay();
            showMessage(`✅ Loaded ${data.productDatabase.length} products from file!`, 'success');
            updateSaveStatus('loaded');
        } else {
            throw new Error('Invalid file format');
        }
        
    } catch (error) {
        if (error.name !== 'AbortError') {
            console.error('Error loading file:', error);
            showMessage('❌ Error loading file. Please check file format.', 'error');
        }
    }
}

// Function to save data to browser storage (fallback)
function saveDataToBrowserStorage() {
    try {
        localStorage.setItem('productDatabase', JSON.stringify(productDatabase));
        localStorage.setItem('dataColumns', JSON.stringify(dataColumns));
        localStorage.setItem('lastSaved', new Date().toISOString());
    } catch (error) {
        console.warn('Could not save data to browser storage:', error);
    }
}

// Function to load data from browser storage (fallback)
function loadDataFromBrowserStorage() {
    try {
        const savedDatabase = localStorage.getItem('productDatabase');
        const savedColumns = localStorage.getItem('dataColumns');
        
        if (savedDatabase) {
            productDatabase = JSON.parse(savedDatabase);
        }
        
        if (savedColumns) {
            dataColumns = JSON.parse(savedColumns);
        }
        
        if (savedDatabase || savedColumns) {
            showMessage('📱 Loaded data from browser storage. Consider saving to local file for backup.', 'info');
        }
    } catch (error) {
        console.warn('Could not load data from browser storage:', error);
    }
}

// Auto-save data when it changes
async function autoSave() {
    if (autoSaveEnabled && fileHandle) {
        await saveDataToFile();
    } else {
        // Fallback to browser storage
        saveDataToBrowserStorage();
    }
}

// Update save status indicator
function updateSaveStatus(status) {
    const statusElement = document.getElementById('saveStatus');
    if (statusElement) {
        const now = new Date().toLocaleTimeString();
        switch(status) {
            case 'saved':
                statusElement.innerHTML = `<i class="fas fa-check-circle" style="color: #38a169;"></i> Saved to file at ${now}`;
                break;
            case 'loaded':
                statusElement.innerHTML = `<i class="fas fa-folder-open" style="color: #667eea;"></i> Loaded from file at ${now}`;
                break;
            case 'unsaved':
                statusElement.innerHTML = `<i class="fas fa-exclamation-triangle" style="color: #e53e3e;"></i> Unsaved changes`;
                break;
            default:
                statusElement.innerHTML = `<i class="fas fa-info-circle" style="color: #666;"></i> Ready`;
        }
    }
}

// Check if File System Access API is supported
function isFileSystemSupported() {
    return 'showSaveFilePicker' in window && 'showOpenFilePicker' in window;
}

// Load saved data when page loads
document.addEventListener('DOMContentLoaded', async function() {
    // Load from static data files automatically (from GitHub/Vercel deployment)
    const productDataLoaded = loadStaticData();

    // Prefer local JSON from project files first
    let marketplaceDataLoaded = await tryLoadGroupsFromLocalJson();

    // Then static JS if present
    if (!marketplaceDataLoaded) {
        marketplaceDataLoaded = loadMarketplaceStaticData();
    }

    // Finally, browser storage fallback
    if (!marketplaceDataLoaded) {
        marketplaceDataLoaded = loadMarketplaceDataFromBrowser();
    }

    if (productDataLoaded || marketplaceDataLoaded) {
        showMessage('✅ Data loaded automatically.', 'success');
    } else {
        showMessage('📂 No data found. Use Upload to create a group.', 'info');
    }

    // File system check (silent)
    isFileSystemSupported();
});

// Save data before page unloads
window.addEventListener('beforeunload', function() {
    if (fileHandle) {
        // Note: Can't use async operations in beforeunload
        saveDataToBrowserStorage(); // Fallback save
    } else {
        saveDataToBrowserStorage();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl+K or Cmd+K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
    
    // Escape to close modal or clear search
    if (e.key === 'Escape') {
        const modal = document.getElementById('importModal');
        if (modal.style.display === 'flex') {
            closeImportModal();
        } else {
            clearSearch();
        }
    }
    
    // Ctrl+I or Cmd+I to open import
    if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
        e.preventDefault();
        openImportModal();
    }
    
    // Ctrl+S or Cmd+S to save to file
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveDataToFile();
    }
    
    // Ctrl+R or Cmd+R to reload static data (prevent browser refresh)
    if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
        e.preventDefault();
        reloadStaticData();
    }
});

// Console helper for developers
// Make navigateToSection globally available for onclick handlers
window.navigateToSection = navigateToSection;

// Debug function to check data structure (silent)
window.checkData = function() {
    return {
        columns: dataColumns,
        sampleProduct: productDatabase[0],
        totalProducts: productDatabase.length
    };
};

// Dashboard ready - silent load

async function tryLoadGroupsFromLocalJson() {
    const candidates = [
        'marketplace-daa.json',              // root file (requested)
        'data/marketplace-data.json'        // default location
    ];
    for (const path of candidates) {
        try {
            const res = await fetch(path, { cache: 'no-store' });
            if (res.ok) {
                const data = await res.json();
                marketplaceGroups = data.marketplaceGroups || [];
                window.MARKETPLACE_SOURCE = 'json';
                displayMarketplaceGroups();
                updateMarketplaceStats();
                showMessage(`📄 Loaded marketplace groups from ${path}.`, 'success');
                return true;
            }
        } catch (_) { /* try next */ }
    }
    return false;
}

/* ========================================
   END OF JAVASCRIPT FILE
   ========================================
   
   This completes all the functionality for the Business Management Dashboard.
   The code is organized, commented, and ready for expansion with new features!
*/
