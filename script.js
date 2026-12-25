const products={
 pink:{name:'Розовый шёпот',price:3490,tile:1},
 white:{name:'Белое облако',price:4290,tile:2},
 spring:{name:'Весеннее утро',price:2790,tile:3},
 tender:{name:'Тихая нежность',price:5490,tile:4}
};
const cart={};
const money=value=>value.toLocaleString('ru-RU')+' ₽';
const countItems=()=>Object.values(cart).reduce((sum,qty)=>sum+qty,0);
const subtotal=()=>Object.entries(cart).reduce((sum,[id,qty])=>sum+products[id].price*qty,0);
function changeQuantity(id,delta){
 if(!Object.hasOwn(products,id))return;
 cart[id]=Math.max(0,Math.min(99,(cart[id]||0)+delta));
 if(!cart[id])delete cart[id];
}
const dialog=document.querySelector('#cart-dialog');
const items=document.querySelector('#cart-items');
const count=document.querySelector('#cart-count');
const checkout=document.querySelector('#checkout');
const shipping=document.querySelector('#shipping');
const total=document.querySelector('#cart-total');
const status=document.querySelector('#order-status');
const notification=document.querySelector('#notification');
let noticeTimer;
function updateTotal(){total.textContent=money(subtotal()+(countItems()?Number(shipping.value):0))}
function renderCart(){
 count.textContent=countItems();
 checkout.hidden=countItems()===0;
 items.innerHTML=Object.entries(cart).map(([id,qty])=>{
  const p=products[id];
  return '<article class="cart-line"><div class="photo tile-'+p.tile+'" aria-hidden="true"></div><div><h3>'+p.name+'</h3><p>'+money(p.price*qty)+'</p><div class="quantity"><button type="button" data-action="minus" data-id="'+id+'" aria-label="Уменьшить количество">−</button><span>'+qty+'</span><button type="button" data-action="plus" data-id="'+id+'" aria-label="Увеличить количество">+</button><button type="button" class="remove" data-action="remove" data-id="'+id+'">Удалить</button></div></div></article>';
 }).join('') || '<p>Корзина пока пуста. Выберите букет в каталоге.</p>';
 updateTotal();
}
document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
 document.querySelectorAll('.filter').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});
 document.querySelectorAll('.product').forEach(p=>{p.hidden=button.dataset.filter!=='all'&&p.dataset.category!==button.dataset.filter});
}));
document.querySelectorAll('.add').forEach(button=>button.addEventListener('click',()=>{
 const id=button.dataset.id;changeQuantity(id,1);status.textContent='';renderCart();
 notification.textContent=products[id].name+' — в корзине';
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notification.textContent='',2400);
}));
document.querySelector('#open-cart').addEventListener('click',()=>{status.textContent='';renderCart();dialog.showModal()});
document.querySelector('#close-cart').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
items.addEventListener('click',e=>{
 const button=e.target.closest('button[data-action]');
 if(!button)return;
 const id=button.dataset.id;
 if(button.dataset.action==='remove')delete cart[id];else changeQuantity(id,button.dataset.action==='plus'?1:-1);
 status.textContent='';renderCart();
 const next=items.querySelector('button[data-id="'+id+'"][data-action="'+button.dataset.action+'"]');
 (next||items.querySelector('button')||document.querySelector('#close-cart')).focus();
});
shipping.addEventListener('change',()=>{status.textContent='';updateTotal()});
document.querySelector('#order').addEventListener('click',()=>{
 if(countItems())status.textContent='Проверка успешна! Итог: '+money(subtotal()+Number(shipping.value))+'. Это демонстрация — заказ не отправлен, оплата не списана.';
});
renderCart();
