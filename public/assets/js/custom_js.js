function tab_slider(){
   
    setTimeout(() => {
        let AlltabsBox = document.querySelectorAll('.tabs_box')
        AlltabsBox.forEach(tabsBox => {

         //let tabsBox = document.querySelector('.tabs_box'),
    
          arrowIcons = document.querySelectorAll('.icon i'),
          allTabs = document.querySelectorAll('.tab')
        //alert(tabsBox);
    
        const handleIcons = () => {
          let scrollVal = Math.round(tabsBox.scrollLeft)
          let maxScrollableWidth = tabsBox.scrollWidth - tabsBox.clientWidth;
          arrowIcons[0].parentElement.style.display = scrollVal > 0 ? "flex" : "none";
          arrowIcons[1].parentElement.style.display = maxScrollableWidth > scrollVal ? "flex" : "none";
        }
    
        arrowIcons.forEach(icon => {
          icon.addEventListener("click", () => {
            // if clicked icon is left, reduce 350 from tabsBox scrollLeft is add
            tabsBox.scrollLeft += icon.id === "left" ? -350 : 350;
            setTimeout(() => handleIcons(), 50)
    
          })
        });
    
        allTabs.forEach(tab => {
          tab.addEventListener("click", () => {
            tabsBox.querySelector('.active').classList.remove('active')
            tab.classList.add('active')
    
          })
        });
    
        let isDragging = false;
    
        const dragging = (e) => {
          if (!isDragging) return;
          tabsBox.classList.add('dragging')
          //alert("hi")
          tabsBox.scrollLeft -= e.movementX;
          handleIcons()
        }
    
        const dragstop = () => {
          isDragging = false;
          tabsBox.classList.remove('dragging')
        }
    
        tabsBox.addEventListener('mousedown', () => isDragging = true)
        tabsBox.addEventListener('mousemove', dragging)
        document.addEventListener('mouseup', dragstop)
    
      }, 5000);
    });

}


