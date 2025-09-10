let total = 0;
const counterElement = document.querySelector('.number p');

function setNum(){
  if(total < 10) {
    counterElement.textContent = "0".concat(total);
  }else{
    counterElement.textContent = total;
  }
}

function addNum(){
  total = total + 1;
  setNum();
}

setNum();