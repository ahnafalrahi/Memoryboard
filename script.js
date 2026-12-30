const canvas = document.querySelector("#canvas")
const imageInput = document.querySelector("#imageInput")
const savestatus = document.querySelector("#saveStatus")

let zoom = 1;
let selectedItem = null;

let undoStack = []
let redostack = []

let restoring = false


function history(){
    if(restoring) return;

    undoStack.push(canvas.innerHTML);

    if(undoStack.length > 40){
        undoStack.shift()
    }

    redostack = []
    savestatus.textContent = "Unsaved Status"
}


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
            event.button !== 0 || item.classList.contains("editing"))
            return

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
                history();
                
            }
        }

        item.addEventListener("pointermove",move);
        item.addEventListener("pointerup", end, {once:true});
        item.addEventListener("pointercancel" ,  end , {once:true})

    })
}

function add(item){
    history()
    item.classList.add("canvas-item");
    item.dataset.rotation = "-20";
    item.style.setProperty("--rotation", "-20deg")
    const rotateBtn =document.createElement("button");
    rotateBtn.className = "rotate-handle";
    rotateBtn.textContent = "↺"
    item.appendChild(rotateBtn)
    rotateItem(item, rotateBtn)
    
    canvas.appendChild(item)
    draggable(item)
    select(item)
    return item
}


function rotateItem(item,handle){
    handle.addEventListener("pointerdown", event =>{
        event.preventDefault();
        event.stopPropagation();

        const rect =item.getBoundingClientRect();
        const centerX = rect.left + rect.width /2;
        const centerY = rect.top + rect.height / 2;

        const startAngle = Math.atan2(
            event.clientY - centerY,
            event.clientX - centerX
        );

        const currentRotaion = parseFloat(item.dataset.rotation) || 0;

        handle.setPointerCapture(event.pointerId);

        function move(e){
            const angle = Math.atan2(
                e.clientY - centerY,
                e.clientX - centerX
            );

            const difference = angle - startAngle;
            const degrees = difference * (180/ Math.PI);
            const rotation = currentRotaion + degrees;

            item.style.setProperty("--rotation",`${rotation}deg`);
            item.dataset.rotation = rotation;
        }

        function end(){
            handle.removeEventListener("pointermove",move)
            handle.removeEventListener("pointerup",end)
            handle.removeEventListener("pointercancel",end)
        }
        handle.addEventListener("pointermove", move)
        handle.addEventListener("pointerup", end)
        handle.addEventListener("pointercancel", end)

    })
    
   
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
    top: 500px;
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


canvas.addEventListener("keydown", e =>{
    const element = e.target.closest(".text-item.editing");
    if(!element) return;

    if(e.key === "Escape" || (e.key  === "Enter" && !e.shiftKey)
    ){  
        e.preventDefault();
        finish(element)
        element.blur()
        }
})




document.addEventListener("keydown", event => {
    
    if((event.key === "Delete" || event.key === "Backspace")
    && selectedItem
    &&
     !document.activeElement.isContentEditable
    
    ){
    history()

    selectedItem.remove()
    selectedItem = null
    }
})

function restore(html){
    restoring = true;
    canvas.innerHTML = html

    selectedItem = null;

    // canvas.querySelectorAll(".canvas-item").forEach(draggable);
    canvas.querySelectorAll(".canvas-item").forEach(item =>{
        draggable(item);
        const handle = item.querySelector(".rotate-handle");
        if(handle){
            rotateItem(item, handle)
        }
    });
    restoring = false
}

document.querySelector("#undoBtn").onclick = () =>{
    if(!undoStack.length) return;
    redostack.push(canvas.innerHTML);
    restore(undoStack.pop())
    savestatus.textContent = "Undo"
}

document.querySelector("#redoBtn").onclick = () =>{
    if(!redostack.length) return;
    undoStack.push(canvas.innerHTML)
    restore(redostack.pop())
    savestatus.textContent = "Redo"
}


function setZoom(value){
    zoom = Math.max(0.5, Math.min(1.5,value))
    canvas.style.transform = `scale(${zoom})`;
    document.querySelector("#zoomValue").textContent = Math.round(zoom * 100) + "%";
}

document.querySelector("#zoomIn").onclick = () =>{
    setZoom(zoom + 0.1);
}

document.querySelector("#zoomOut").onclick = () => {
    setZoom(zoom - 0.1)
}

document.querySelector("#saveBtn").onclick = () => {
    const editing = canvas.querySelector(".text-item.editing")
    if(editing){
        finish(editing)
    }
    localStorage.setItem(
        "MemoryBoard", canvas.innerHTML
    )
    savestatus.textContent = "Saved in your browser"
}

const saved =  localStorage.getItem("MemoryBoard");
if(saved){
    restore(saved)
}

const downlaodBtn = document.querySelector("#downloadBtn")
const workspace = document.querySelector(".workspace")


downlaodBtn.onclick = async () => {
    workspace.classList.add("hide-rotate")
    const boardDownload = await html2canvas(workspace,{
        scale: 2,
        // backgroundColor: "#0000",
        onclone: (clonedDoc) =>{
            const clonedWorkspace = clonedDoc.querySelector(".workspace");
            clonedWorkspace.style.backgroundImage = "radial-gradient(#c9c9c9 1px, transparent 1px)";
            clonedWorkspace.style.backgroundSize = "20px 20px";
        }
    });

    workspace.classList.remove("hide-rotate")
    const link = document.createElement("a")
    link.download = "My-MemoryBoard.png"
    link.href = boardDownload.toDataURL("image/png")
    link.click()
}







// downlaodBtn.onclick = async() =>{
//     try{
//         console.log(".Download clckekeke")
//         console.log("html2canvas", typeof html2canvas)

//         const boardDownload = await html2canvas(workspace,{
//             scale: 2,
//             backgroundColor : "#ffff"

//         })
//         console.log("canvas generated", boardDownload)
//         const link = document.createElement("a")
//         link.download = "My-MemoryBoard.png"
//         link.href = boardDownload.toDataURL("image/png")
//         link.click()
//     }catch(error){
//         console.error("download error", error)
//     }


// }
