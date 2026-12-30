const canvas = document.querySelector("#canvas")
const imageInput = document.querySelector("#imageInput")
const savestatus = document.querySelector("#saveInputs")

let zoom = 1;
let selectedItem = null;

let undoStack = []
let redostack = []

let restoring = false


function select(item){
    document.querySelectorAll(".canvas-item.selected").
    forEach(e => e.classList.remove("selected"))

    selectedItem = item;

    if(item){
        item.classList.add("selected")
    }
}

function draggable(item){
    if(item.dataset.dragReady) return;

    item.dataset.dragReady = "true";

    item.addEventListener("pointerdown", event =>{
        if(
            event.button !== 0 || item.classList.contains("editing")
        )return

        event.preventDefault();
        select (item)

        const startX = event.clientX;
        const startY = event.clientY;

        const initialLeft = item.offsetLeft;
        const initialTop = item.offsetTop;

        let moved = false;
        item.setPointerCapture(event.pointerId);

        function move(movement){
            const dx = (movement.clientX - startX) / zoom;
            const dy = (movement.clientY - startY) / zoom;

            if (Math.abs(dy) > 2 ){
                moved = true;
            }

            item.style.left = initialLeft + dx + "px"
            item.style.top = initialTop + dy + "px"
        }

        function end(){
            item.removeEventlistener("pointermove",move);
            if(moved){
                histoty();
                
            }
        }

        item.addEventListener("ponitermove",move);
        item.addEventListener("pointerup", end, {once:true});
        item.addEventListener("pointercancel" ,  end , {once:true})

    })
}

