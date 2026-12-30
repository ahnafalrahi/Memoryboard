const canvas = document.querySelector("#canvas")
const imageInput = document.querySelector("#imageInput")
const savestatus = document.querySelector(".save")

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

            if (Math.abs(dx) > 2 || Math.abs(dy) >2 ){
                moved = true;
            }

            item.style.left = initialLeft + dx + "px"
            item.style.top = initialTop + dy + "px"
        }

        function end(){
            item.removeEventListener("pointermove",move);
            if(moved){
                // history();
                
            }
        }

        item.addEventListener("pointermove",move);
        item.addEventListener("pointerup", end, {once:true});
        item.addEventListener("pointercancel" ,  end , {once:true})

    })
}

function add(item){
    // history()
    item.classList.add("canvas-item");
    canvas.appendChild(item)
    draggable(item)
    select(item)
    return item
}

document.querySelector("#imageBtn").onclick = () =>{
    imageInput.click()
}


imageInput.onchange = event =>{
    const file =  event.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    
    reader.onload = () =>{
        const img = new Image();

        img.onload = ()=>{
            const width = Math.min(320, img.naturalWidth)

            const height = width * (img.naturalHeight / img.naturalWidth)
            const element = document.createElement("div")
            element.className = "image-item";
            element.style.cssText = 
            `left:${(canvas.clientWidth - width) / 2}px
            top:${(canvas.clientHeight - height) / 2}px
            width: ${width}px
            height: ${height +  20}px`

            const picture =  document.createElement("img")

            picture.src = reader.result;
            picture.alt = file.name;
            picture.style.height = height + "px"
            element.appendChild(picture);
            add(element)
        }

        img.src = reader.result

    }

    reader.readAsDataURL(file);
    imageInput.value = "";
}

document.querySelector("#textBtn").onclick = ()=>{
    const element =  document.createElement("div");

    element.className = "text-item editing"
    element.contentEditable = "true"
    element.spellcheck = false;
    element.textContent = "Write it out"

    element.style.cssText = `
    left: 700px;
    top: 500px'
    `
    add(element);

    element.focus();

    const range = document.createRange();

    range.selectNodeContents(element);
    const selection = getSelection();

    selection.removeAllRanges();
    selection.addRange(range);
}

function finish(element){
    if(!element.classList.contains("editing"))
        return
    element.classList.remove("editing")
    element.contentEditable = "false"

    if (!element.textContent.trim()){
        element.remove();
        select(null)
    }else{
        // history()
    }
}

canvas.addEventListener("pointerdown", event =>{
    const editing = canvas.querySelector(".text-item.editing")
    if (editing && !editing.contains(event.target)){
        finish(editing);
    }
    if (event.target === canvas){
        select(null)
    }
})

canvas.addEventListener("dblclick", e =>{
    const element = e.target.closest(".text-item");

    if(!element) return;

    element.contentEditable = "true"
    element.classList.add("editing");

    element.focus()
})







document.addEventListener("keydown", event => {
    if((event.key === "Delete" || event.key === "Backspace")
    && selectedItem
    && selectedItem.classList.contains("editing") &&
     !document.activeElement.isContentEditable
    
    ){
    // history()

    selectedItem.remove()
    selectedItem = null
    }
})






