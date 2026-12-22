
export function createInventory() {

    const holding = [null, null, null];
    const backpack = Array(10).fill(null);

    let selectedSlot = 0;
    let selectedBackpackSlot = null;
    let backpackOpen = false;

    // =================================
    // STYLES
    // =================================

    const style = document.createElement("style");

    style.textContent = `
        #inventoryUI {
            position: fixed;
            inset: 0;
            pointer-events: none;
            z-index: 1000;
            font-family: Arial, sans-serif;
            color: white;
        }

        #holdingSlots {
            position: absolute;
            bottom: 22px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            gap: 9px;
            align-items: center;
            pointer-events: auto;
        }

        .inv-slot {
            width: 58px;
            height: 58px;
            background: rgba(15,15,15,0.88);
            border: 2px solid #777;
            border-radius: 7px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            cursor: pointer;
            box-sizing: border-box;
            font-size: 11px;
            user-select: none;
        }

        .inv-slot.selected {
            border: 3px solid #ffffff;
            background: rgba(65,65,65,0.95);
        }

        .inv-slot:hover {
            background: rgba(90,90,90,0.95);
        }

        .item-name {
            font-size: 10px;
            text-align: center;
            overflow-wrap: anywhere;
        }

        #backpackButton {
            width: 58px;
            height: 58px;
            background: rgba(15,15,15,0.88);
            color: white;
            border: 2px solid #777;
            border-radius: 7px;
            font-size: 22px;
            cursor: pointer;
        }

        #backpackPanel {
            position: absolute;
            left: 50%;
            top: 50%;
            transform: translate(-50%,-50%);
            width: min(340px,90vw);
            background: rgba(12,12,12,0.97);
            border: 2px solid #777;
            border-radius: 10px;
            padding: 15px;
            pointer-events: auto;
            display: none;
            box-sizing: border-box;
        }

        #backpackPanel h2 {
            margin: 0 0 14px;
        }

        #backpackGrid {
            display: grid;
            grid-template-columns: repeat(5,1fr);
            gap: 7px;
        }

        #closeBackpack {
            margin-top: 14px;
            width: 100%;
            padding: 9px;
            background: #333;
            border: 1px solid #888;
            color: white;
            cursor: pointer;
            border-radius: 5px;
        }
    `;

    document.head.appendChild(style);

    // =================================
    // UI
    // =================================

    const ui = document.createElement("div");
    ui.id = "inventoryUI";

    ui.innerHTML = `
        <div id="holdingSlots"></div>

        <div id="backpackPanel">
            <h2>BACKPACK</h2>
            <div id="backpackGrid"></div>
            <button id="closeBackpack">CLOSE</button>
        </div>
    `;

    document.body.appendChild(ui);

    const holdingContainer = ui.querySelector("#holdingSlots");
    const backpackPanel = ui.querySelector("#backpackPanel");
    const backpackGrid = ui.querySelector("#backpackGrid");

    const backpackButton = document.createElement("button");

    backpackButton.id = "backpackButton";
    backpackButton.textContent = "▣";
    backpackButton.title = "Open backpack";

    // =================================
    // SLOT CREATION
    // =================================

    function createSlot(item, index, isBackpack) {

        const slot = document.createElement("div");

        slot.className = "inv-slot";

        if (!isBackpack && index === selectedSlot) {
            slot.classList.add("selected");
        }

        if (
            isBackpack &&
            index === selectedBackpackSlot
        ) {
            slot.classList.add("selected");
        }

        slot.innerHTML = `
            <span>${index + 1}</span>
            <span class="item-name">
                ${item ? item.name : "EMPTY"}
            </span>
        `;

        slot.addEventListener("click", () => {

            if (!isBackpack) {

                if (backpackOpen && selectedBackpackSlot !== null) {

                    swapHoldingAndBackpack(
                        index,
                        selectedBackpackSlot
                    );

                    selectedBackpackSlot = null;

                } else {

                    selectedSlot = index;

                }

            } else {

                if (selectedBackpackSlot === null) {

                    selectedBackpackSlot = index;

                } else {

                    swapBackpackItems(
                        selectedBackpackSlot,
                        index
                    );

                    selectedBackpackSlot = null;

                }

            }

            render();
        });

        return slot;
    }

    // =================================
    // SWAPPING
    // =================================

    function swapHoldingAndBackpack(holdingIndex, backpackIndex) {

        const temp = holding[holdingIndex];

        holding[holdingIndex] = backpack[backpackIndex];

        backpack[backpackIndex] = temp;
    }

    function swapBackpackItems(first, second) {

        const temp = backpack[first];

        backpack[first] = backpack[second];

        backpack[second] = temp;
    }

    // =================================
    // RENDER
    // =================================

    function render() {

        holdingContainer.innerHTML = "";

        holding.forEach((item, index) => {

            holdingContainer.appendChild(
                createSlot(item, index, false)
            );

        });

        holdingContainer.appendChild(backpackButton);

        backpackGrid.innerHTML = "";

        backpack.forEach((item, index) => {

            backpackGrid.appendChild(
                createSlot(item, index, true)
            );

        });

        backpackPanel.style.display =
            backpackOpen ? "block" : "none";
    }

    // =================================
    // BUTTONS
    // =================================

    backpackButton.addEventListener("click", () => {

        backpackOpen = !backpackOpen;
        selectedBackpackSlot = null;

        render();

    });

    ui.querySelector("#closeBackpack").addEventListener("click", () => {

        backpackOpen = false;
        selectedBackpackSlot = null;

        render();

    });

    // =================================
    // ADD ITEM
    // =================================

    function addItem(item) {

        const emptyHolding = holding.findIndex(x => x === null);

        if (emptyHolding !== -1) {

            holding[emptyHolding] = item;

        } else {

            const emptyBackpack = backpack.findIndex(x => x === null);

            if (emptyBackpack === -1) {
                return false;
            }

            backpack[emptyBackpack] = item;

        }

        render();

        return true;
    }

    // =================================
    // REMOVE SELECTED ITEM
    // =================================

    function removeSelectedItem() {

        const item = holding[selectedSlot];

        holding[selectedSlot] = null;

        render();

        return item;
    }

    function getSelectedItem() {

        return holding[selectedSlot];

    }

    // =================================
    // CLEANUP
    // =================================

    function destroy() {

        ui.remove();
        style.remove();

    }

    render();

    return {
        addItem,
        removeSelectedItem,
        getSelectedItem,
        destroy,
        holding,
        backpack
    };

}
