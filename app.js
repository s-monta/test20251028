(()=>{
  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const list = document.getElementById('todo-list');
  const clearBtn = document.getElementById('clear-completed');
  const persistCheckbox = document.getElementById('persist');

  let todos = [];
  const STORAGE_KEY = 'simple_demo_todos_v1';

  function render(){
    list.innerHTML = '';
    todos.forEach(t=>{
      const li = document.createElement('li');
      li.className = 'todo' + (t.done? ' done': '');
      li.innerHTML = `
        <input type="checkbox" ${t.done? 'checked': ''} data-id="${t.id}">
        <div class="text">${escapeHtml(t.text)}</div>
        <button data-action="remove" data-id="${t.id}">✕</button>
      `;
      list.appendChild(li);
    });
    if(persistCheckbox.checked) save();
  }

  function add(text){
    if(!text || !text.trim()) return;
    todos.unshift({id:Date.now().toString(36),text:text.trim(),done:false});
    render();
  }

  function toggle(id){
    const t = todos.find(x=>x.id===id);
    if(t) t.done = !t.done;
    render();
  }

  function remove(id){
    todos = todos.filter(x=>x.id!==id);
    render();
  }

  function clearCompleted(){
    todos = todos.filter(x=>!x.done);
    render();
  }

  function save(){
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(todos))}catch(e){console.warn('save failed',e)}
  }

  function load(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if(raw){
        todos = JSON.parse(raw);
      }
    }catch(e){console.warn('load failed',e)}
  }

  function escapeHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

  form.addEventListener('submit',e=>{
    e.preventDefault();
    add(input.value);
    input.value = '';
    input.focus();
  });

  list.addEventListener('click',e=>{
    const id = e.target.dataset.id;
    if(e.target.matches('button[data-action="remove"]')) remove(id);
  });

  list.addEventListener('change',e=>{
    if(e.target.matches('input[type="checkbox"]')){
      toggle(e.target.dataset.id);
    }
  });

  clearBtn.addEventListener('click',()=>clearCompleted());

  // Persist checkbox toggles load/save
  persistCheckbox.addEventListener('change',e=>{
    if(e.target.checked){load();render();}
  });

  // initial
  if(localStorage.getItem(STORAGE_KEY)){
    // enable persist by default if stored data exists
    persistCheckbox.checked = true;
    load();
  }
  render();
})();
