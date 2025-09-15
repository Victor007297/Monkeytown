    // --- House selection and placement logic ---
    const normaleMenuScreen = document.getElementById('normaleGebouwenMenu');
    const bijzondereMenuScreen = document.getElementById('bijzondereGebouwenMenu');
    const placementScreen = document.getElementById('placementScreen');
    const backToSelection = document.getElementById('backToSelection');
    const placementGrid = document.getElementById('placementGrid');
    // Inventory of bought houses (array of {type, label, emoji})
    let boughtHouses = [];
    // Track coins
    let coins = 100;
    const coinsDisplay = document.querySelector('.coins em');
    function updateCoinsDisplay() {
        if (coinsDisplay) {
            coinsDisplay.textContent = coins;
        }
    }
    updateCoinsDisplay();

    // Animate coins display
    function animateCoins() {
        const coinsBox = document.querySelector('.corner-points');
        if (coinsBox) {
            coinsBox.classList.remove('coin-anim');
            // Force reflow for restart
            void coinsBox.offsetWidth;
            coinsBox.classList.add('coin-anim');
        }
    }

    // Helper: get house info from square
    function getHouseInfo(square) {
        // Use data-type and text (emoji/label)
        const type = square.getAttribute('data-type');
        const price = parseInt(square.getAttribute('data-price'), 10) || 0;
        // Get emoji and label from innerHTML (first text node and emoji)
        let emoji = '';
        let label = '';
        // Try to get emoji and label from the first child node
        const text = square.childNodes[0]?.nodeValue?.trim() || '';
        if (/^[^\w\s]/.test(text)) {
            emoji = text.split(' ')[0];
            label = text.replace(emoji, '').trim();
        } else {
            label = text;
        }
        // If not found, fallback to first span
        if (!emoji) {
            const firstSpan = square.querySelector('span');
            if (firstSpan) {
                emoji = firstSpan.textContent.trim();
            }
        }
        return { type, label, emoji, price };
    }

    // Click handler for house squares (buy house)
    function handleHouseBuy(e) {
        // Only if not clicking the options icon
        if (e.target.classList && e.target.classList.contains('options-icon')) return;
        const square = e.currentTarget;
        const info = getHouseInfo(square);
        if (coins < info.price) {
            // Red shake animation
            square.classList.remove('shake-anim');
            void square.offsetWidth;
            square.classList.add('shake-anim');
            return;
        }
        coins -= info.price;
        updateCoinsDisplay();
        animateCoins();
        boughtHouses.push(info);
        // Green flash animation on bought square
        square.classList.remove('green-anim');
        void square.offsetWidth;
        square.classList.add('green-anim');
        // Pop animation on bought square
        square.classList.remove('pop-anim');
        void square.offsetWidth;
        square.classList.add('pop-anim');
    }

    // Add green hover effect for squares you can buy
    document.querySelectorAll('.gebouw-square[data-type]:not(.special)').forEach(sq => {
        sq.addEventListener('mouseenter', function() {
            const info = getHouseInfo(sq);
            if (coins >= info.price) {
                sq.classList.add('canbuy-hover');
            }
        });
        sq.addEventListener('mouseleave', function() {
            sq.classList.remove('canbuy-hover');
        });
    });

    // Attach buy handler to all house squares (except special square)
    document.querySelectorAll('.gebouw-square[data-type]').forEach(sq => {
        if (!sq.classList.contains('special')) {
            sq.addEventListener('click', handleHouseBuy);
        }
    });

    // Back button: return to selection
    if (backToSelection) {
        backToSelection.addEventListener('click', function() {
            placementScreen.style.display = 'none';
            normaleMenuScreen.style.display = 'flex';
            bijzondereMenuScreen.style.display = 'none';
        });
    }

    // Render placement grid (6x4)
    function renderPlacementGrid() {
        placementGrid.innerHTML = '';
        for (let y = 0; y < 4; y++) {
            for (let x = 0; x < 6; x++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.dataset.x = x;
                cell.dataset.y = y;
                // Allow drop
                cell.addEventListener('dragover', function(ev) {
                    ev.preventDefault();
                    cell.classList.add('drag-over');
                });
                cell.addEventListener('dragleave', function() {
                    cell.classList.remove('drag-over');
                });
                cell.addEventListener('drop', function(ev) {
                    ev.preventDefault();
                    cell.classList.remove('drag-over');
                    const houseIdx = ev.dataTransfer.getData('houseIdx');
                    if (houseIdx !== undefined && boughtHouses[houseIdx]) {
                        // Place house emoji in cell
                        cell.innerHTML = `<span class="placed-house">${boughtHouses[houseIdx].emoji || '🏠'}</span>`;
                    }
                });
                placementGrid.appendChild(cell);
            }
        }
    }

    // Render inventory of bought houses (as draggable items above grid)
    function renderInventory() {
        // Remove old inventory bar if present
        let oldBar = document.getElementById('inventoryBar');
        if (oldBar) oldBar.remove();
        if (!boughtHouses.length) return;
        const bar = document.createElement('div');
        bar.id = 'inventoryBar';
        bar.style.display = 'flex';
        bar.style.gap = '18px';
        bar.style.justifyContent = 'center';
        bar.style.margin = '0 0 18px 0';
        bar.style.alignItems = 'center';
        boughtHouses.forEach((house, idx) => {
            const item = document.createElement('div');
            item.className = 'inventory-house';
            item.draggable = true;
            item.innerHTML = `<span class="inv-emoji">${house.emoji || '🏠'}</span> <span class="inv-label">${house.label}</span> <span class="house-price">€${house.price}</span>`;
            item.addEventListener('dragstart', function(ev) {
                ev.dataTransfer.setData('houseIdx', idx);
            });
            bar.appendChild(item);
        });
                        cell.innerHTML = `<span class=\"placed-house\">${boughtHouses[houseIdx].emoji || '🏠'}</span><span class=\"house-price\" style=\"margin-left:6px;font-size:0.95rem;\">€${boughtHouses[houseIdx].price}</span>`;
    }
window.onload = function () {
    // Decoration overlay logic
    const decorationOverlay = document.getElementById('decorationOverlay');
    const closeDecorationOverlay = document.getElementById('closeDecorationOverlay');

    // Menu close and decoration menu logic
    const closeToolMenu = document.getElementById('closeToolMenu');
    const openDecorationMenu = document.getElementById('openDecorationMenu');

    if (closeToolMenu && toolMenu) {
        closeToolMenu.addEventListener('click', function() {
            toolMenu.classList.remove('is-visible');
        });
    }
    if (openDecorationMenu && decorationOverlay) {
        openDecorationMenu.addEventListener('click', function() {
            decorationOverlay.style.display = 'flex';
        });
    }


    // Track the last clicked building square
    let lastSquare = null;
    document.body.addEventListener('click', function(e) {
        if (e.target.classList && e.target.classList.contains('options-icon')) {
            e.stopPropagation();
            decorationOverlay.style.display = 'flex';
            // Find the parent building square
            lastSquare = e.target.closest('.gebouw-square');
            // Ensure a container for decorations exists
            if (lastSquare && !lastSquare.querySelector('.decoration-row')) {
                const row = document.createElement('div');
                row.className = 'decoration-row';
                lastSquare.appendChild(row);
            }
        }
    });

    // Close overlay when close button is clicked
    if (closeDecorationOverlay) {
        closeDecorationOverlay.addEventListener('click', function() {
            decorationOverlay.style.display = 'none';
        });
    }

    // Optional: close overlay when clicking outside the content
    decorationOverlay.addEventListener('click', function(e) {
        if (e.target === decorationOverlay) {
            decorationOverlay.style.display = 'none';
        }
    });

    // Handle decoration selection: draw emoji/icon in the building square
    document.querySelectorAll('.decoration-option').forEach(option => {
        option.addEventListener('click', function() {
            if (lastSquare) {
                // Add new decoration emoji/icon to the row
                let row = lastSquare.querySelector('.decoration-row');
                if (!row) {
                    row = document.createElement('div');
                    row.className = 'decoration-row';
                    lastSquare.appendChild(row);
                }
                const decoWrap = document.createElement('span');
                decoWrap.className = 'decoration-emoji-wrap';
                const deco = document.createElement('span');
                deco.className = 'decoration-emoji';
                deco.textContent = option.textContent.split(' ')[0]; // Emoji only
                // Remove button
                const removeBtn = document.createElement('button');
                removeBtn.className = 'remove-decoration';
                removeBtn.innerHTML = '&times;';
                removeBtn.title = 'Verwijder decoratie';
                removeBtn.onclick = function(ev) {
                    ev.stopPropagation();
                    decoWrap.remove();
                };
                decoWrap.appendChild(deco);
                decoWrap.appendChild(removeBtn);
                row.appendChild(decoWrap);
            }
            decorationOverlay.style.display = 'none';
        });
    });
    // Menu navigation logic
    const normaleMenu = document.getElementById('normaleGebouwenMenu');
    const bijzondereMenu = document.getElementById('bijzondereGebouwenMenu');
    const toBijzondere = document.getElementById('toBijzondere');
    const backToNormale = document.getElementById('backToNormale');

    if (toBijzondere && bijzondereMenu && normaleMenu) {
        toBijzondere.addEventListener('click', function() {
            normaleMenu.style.display = 'none';
            bijzondereMenu.style.display = 'flex';
        });
    }
    if (backToNormale && bijzondereMenu && normaleMenu) {
        backToNormale.addEventListener('click', function() {
            bijzondereMenu.style.display = 'none';
            normaleMenu.style.display = 'flex';
        });
    }

    const button = document.getElementById("openToolMenu");
    // toolMenu is already declared above
    button.addEventListener("click", function () {
        toolMenu.classList.toggle("is-visible");
    });

    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');

    // Set canvas size (adjust as needed)
    canvas.width = 800;
    canvas.height = 600;

    // Store block data
    const blocks = [];

    // Draw and store 3 rows of 4 smaller blocks under the first big rectangle
    for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 4; i++) {
            const x = 110 + i * 45;
            const y = 220 + row * 45;
            blocks.push({ x, y, w: 40, h: 40, color: '#4a90e2', group: 'normale' });
        }
    }

    // Draw and store 3 rows of 4 smaller blocks under the second big rectangle
    for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 4; i++) {
            const x = 510 + i * 45;
            const y = 220 + row * 45;
            blocks.push({ x, y, w: 40, h: 40, color: '#7ed957', group: 'bijzondere' });
        }
    }

    let selectedBlockIndex = null;
    let hoveredBlockIndex = null;

    function drawBlocks() {
        // Redraw background rectangles and text
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = 'blue';
        ctx.fillRect(100, 100, 200, 100);
        ctx.fillStyle = 'white';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Normale gebouwen', 200, 150);

        ctx.fillStyle = 'green';
        ctx.fillRect(500, 100, 200, 100);
        ctx.fillStyle = 'white';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('bijzondere gebouwen', 600, 150);

        // Draw all blocks
        blocks.forEach((block, idx) => {
            // Hover effect: lighten color
            if (idx === hoveredBlockIndex) {
                ctx.save();
                ctx.globalAlpha = 0.7;
                ctx.fillStyle = block.color;
                ctx.fillRect(block.x - 2, block.y - 2, block.w + 4, block.h + 4);
                ctx.restore();
            }
            ctx.fillStyle = block.color;
            ctx.fillRect(block.x, block.y, block.w, block.h);
            // Draw border if selected
            if (idx === selectedBlockIndex) {
                ctx.strokeStyle = 'red';
                ctx.lineWidth = 3;
                ctx.strokeRect(block.x - 2, block.y - 2, block.w + 4, block.h + 4);
            } else if (idx === hoveredBlockIndex) {
                ctx.strokeStyle = 'orange';
                ctx.lineWidth = 2;
                ctx.strokeRect(block.x - 2, block.y - 2, block.w + 4, block.h + 4);
            }
        });
    }

    drawBlocks();

    canvas.addEventListener('mousemove', function (e) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        let found = false;
        hoveredBlockIndex = null;
        blocks.forEach((block, idx) => {
            if (
                mouseX >= block.x &&
                mouseX <= block.x + block.w &&
                mouseY >= block.y &&
                mouseY <= block.y + block.h
            ) {
                hoveredBlockIndex = idx;
                found = true;
            }
        });
        drawBlocks();
        canvas.style.cursor = found ? 'pointer' : 'default';
    });

    canvas.addEventListener('mouseleave', function () {
        hoveredBlockIndex = null;
        drawBlocks();
        canvas.style.cursor = 'default';
    });

    canvas.addEventListener('click', function (e) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        selectedBlockIndex = null;
        blocks.forEach((block, idx) => {
            if (
                mouseX >= block.x &&
                mouseX <= block.x + block.w &&
                mouseY >= block.y &&
                mouseY <= block.y + block.h
            ) {
                selectedBlockIndex = idx;
            }
        });
        drawBlocks();
    });
};