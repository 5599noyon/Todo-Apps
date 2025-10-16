import React, { useState, useEffect } from 'react';
import { Plus, Check, Circle, CheckCircle2, Edit2, X, Settings, Camera, Clock, Sparkles, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import Profile from './Profile';

export default function TodoApp() {
  const loadFromMemory = (key, defaultValue) => {
    try {
      const stored = sessionStorage.getItem(`taskflow_${key}`);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch (e) {
      return defaultValue;
    }
  };

  const saveToMemory = (key, value) => {
    try {
      sessionStorage.setItem(`taskflow_${key}`, JSON.stringify(value));
    } catch (e) {
      console.error('Storage error:', e);
    }
  };

  const [todos, setTodos] = useState(() => loadFromMemory('todos', []));
  const [completedHistory, setCompletedHistory] = useState(() => loadFromMemory('completedHistory', []));
  const [inputValue, setInputValue] = useState('');
  const [listName, setListName] = useState(() => loadFromMemory('listName', ''));
  const [filter, setFilter] = useState('all');
  const [toast, setToast] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [showCongrats, setShowCongrats] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState([]);
  const [expandedHistory, setExpandedHistory] = useState({});
  const TodoYear = new Date().getFullYear()
  
  const [user, setUser] = useState(() => loadFromMemory('user', {
    name: 'John Doe',
    email: 'john@example.com',
    avatar: 'JD',
    avatarImage: null,
    joinedDate: 'Jan 2025'
  }));
  const [showProfile, setShowProfile] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ ...user });

  useEffect(() => {
    saveToMemory('todos', todos);
  }, [todos]);

  useEffect(() => {
    saveToMemory('completedHistory', completedHistory);
  }, [completedHistory]);

  useEffect(() => {
    saveToMemory('user', user);
  }, [user]);

  useEffect(() => {
    saveToMemory('listName', listName);
  }, [listName]);

  useEffect(() => {
    if (todos.length > 0 && todos.every(todo => todo.completed)) {
      setShowCongrats(true);
      setTimeout(() => {
        const historyEntry = {
          id: Date.now(),
          completedAt: new Date().toISOString(),
          tasks: [...todos],
          totalTasks: todos.length,
          listName: listName || 'Untitled List'
        };
        setCompletedHistory([historyEntry, ...completedHistory]);
        setTodos([]);
        setListName('');
        saveToMemory('listName', '');
        setShowCongrats(false);
        showToast('All tasks completed! Starting fresh 🎉', 'success');
      }, 3000);
    }
  }, [todos]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2000);
  };

  const addTodo = () => {
    if (inputValue.trim()) {
      const newTodo = {
        id: Date.now(),
        text: inputValue,
        completed: false,
        category: 'personal',
        createdAt: new Date().toISOString()
      };
      setTodos([newTodo, ...todos]);
      setInputValue('');
      showToast('Task added successfully!');
    }
  };

  const toggleTodo = (id) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { 
        ...todo, 
        completed: !todo.completed,
        completedAt: !todo.completed ? new Date().toISOString() : null
      } : todo
    ));
  };

  const toggleSelectHistory = (id) => {
    if (selectedHistory.includes(id)) {
      setSelectedHistory(selectedHistory.filter(selectedId => selectedId !== id));
    } else {
      setSelectedHistory([...selectedHistory, id]);
    }
  };

  const selectAllHistory = () => {
    if (selectedHistory.length === completedHistory.length) {
      setSelectedHistory([]);
    } else {
      setSelectedHistory(completedHistory.map(entry => entry.id));
    }
  };

  const deleteSelectedHistory = () => {
    setCompletedHistory(completedHistory.filter(entry => !selectedHistory.includes(entry.id)));
    setSelectedHistory([]);
    showToast(`${selectedHistory.length} history entries deleted`, 'info');
  };

  const toggleExpandHistory = (id) => {
    setExpandedHistory(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const startEdit = (id, text) => {
    setEditingId(id);
    setEditValue(text);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id));
    showToast('Task deleted', 'info');
  };

  const saveEdit = (id) => {
    if (editValue.trim()) {
      setTodos(todos.map(todo =>
        todo.id === id ? { ...todo, text: editValue } : todo
      ));
      setEditingId(null);
      setEditValue('');
      showToast('Task updated successfully!');
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileForm({ ...profileForm, avatarImage: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const saveProfile = () => {
    if (profileForm.name.trim()) {
      const newAvatar = profileForm.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
      setUser({ ...profileForm, avatar: newAvatar });
      setIsEditingProfile(false);
      showToast('Profile updated successfully!');
    }
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const stats = {
    total: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length
  };

  const completionPercentage = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 py-12 px-4 flex items-center justify-center ">

     <div>
<div>
                <div className="drawer drawer-open">
  <input id="my-drawer-4" type="checkbox" className="drawer-toggle" />
  <div className="drawer-content">
    {/* Page content here */}
  </div>

  <div className="drawer-side is-drawer-close:overflow-visible">
    <label htmlFor="my-drawer-4" aria-label="close sidebar" className="drawer-overlay"></label>
    <div className="is-drawer-close:w-14 is-drawer-open:w-64 bg-base-200 flex flex-col items-start h-[516px] translate-y-[280px] rounded-l-[10px] ">
      {/* Sidebar content here */}
      <ul className="menu w-full grow ">

        {/* Profile */}
        <li>
          <button 
            onClick={() => setShowProfile(true)}
            className="is-drawer-close:tooltip is-drawer-close:tooltip-right gap-3 flex items-center justify-center " 
            data-tip="Profile"
          >
            <div className="relative inline-block mb-4">
                {user.avatarImage ? (
                  <img src={user.avatarImage} alt="Profile" className="w-[40px] h-[40px] rounded-full object-cover shadow-lg" />
                ) : (
                  <div className="w-[40px] h-[40px] bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                    {user.avatar}
                  </div>
                )}
                {isEditingProfile && (
                  <label className="absolute bottom-0 right-0 p-2 bg-purple-600 rounded-full cursor-pointer hover:bg-purple-700 shadow-lg">
                    <Camera size={16} className="text-white" />
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                )}
              </div>
            <div className="text-left is-drawer-close:hidden grid items-start justify-start ">
                <div className="text-sm font-medium text-amber-50">{user.name}</div>
                <div className="text-sm font-medium text-amber-50">{user.email}</div>
                <div className="text-xs text-green-500">{completionPercentage}% completed</div>
              </div>
          </button>
        </li>

        {/* History */}
        <li>
          <button 
            onClick={() => setShowHistory(true)}
            className="is-drawer-close:tooltip is-drawer-close:tooltip-right mt-8 flex items-center justify-center gap-3 bg-transparent " 
            data-tip="History"
          >
            <Clock size={20} />
            <span className="is-drawer-close:hidden">History</span>
            {completedHistory.length > 0 && (
              <span className="is-drawer-close:hidden px-2 py-0.5 bg-purple-600 text-white text-xs rounded-full ml-auto">
                {completedHistory.length}
              </span>
            )}
          </button>
        </li>
      </ul>

      {/* button to open/close drawer */}
      <div className="m-2 is-drawer-close:tooltip is-drawer-close:tooltip-right" data-tip="Open">
        <label htmlFor="my-drawer-4" className="btn btn-ghost btn-circle drawer-button is-drawer-open:rotate-y-180">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" strokeLinejoin="round" strokeLinecap="round" strokeWidth="2" fill="none" stroke="currentColor" className="inline-block size-4 my-1.5"><path d="M4 4m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z"></path><path d="M9 4v16"></path><path d="M14 10l2 2l-2 2"></path></svg>
        </label>
      </div>

    </div>
  </div>
</div>
     </div>
     </div>

     <div>
           {showCongrats && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl shadow-2xl p-12 text-center max-w-md animate-bounce">
            <Sparkles size={80} className="mx-auto text-yellow-400 mb-6" />
            <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
              Congratulations! 🎉
            </h2>
            <p className="text-xl text-gray-700 mb-2">You completed all your tasks!</p>
            <p className="text-gray-500">Great job staying productive!</p>
          </div>
        </div>
      )}

      {showHistory && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-8 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setShowHistory(false);
                setSelectedHistory([]);
              }}
              className="absolute top-4 right-4 p-2 hover:bg-red-200 cursor-pointer rounded-full transition-colors"
              title="Close"
            >
              <X color="#ff0000" />
            </button>

            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Completed Your Task History
            </h2>
            <p className="text-gray-600 mb-6">Your previous completed task lists</p>

            {completedHistory.length > 0 && (
              <div className="flex gap-3 mb-6">
                <button
                  onClick={selectAllHistory}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                >
                  {selectedHistory.length === completedHistory.length ? 'Deselect All' : 'Select All'}
                </button>
                {selectedHistory.length > 0 && (
                  <button
                    onClick={deleteSelectedHistory}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm flex items-center gap-2"
                  >
                    Delete Selected ({selectedHistory.length})
                  </button>
                )}
              </div>
            )}

            {completedHistory.length === 0 ? (
              <div className="text-center py-12">
                <Clock size={64} className="mx-auto text-gray-400 opacity-50 mb-4" />
                <p className="text-gray-500 text-lg">No completed history yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {completedHistory.map((entry) => (
                  <div key={entry.id} className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border border-purple-200 overflow-hidden">
                    <div className="p-4">
                      <div className="flex items-center gap-4">
                        <input
                          type="checkbox"
                          checked={selectedHistory.includes(entry.id)}
                          onChange={() => toggleSelectHistory(entry.id)}
                          className="w-5 h-5 rounded border-2 border-purple-400 cursor-pointer"
                        />
                        <button
                          onClick={() => toggleExpandHistory(entry.id)}
                          className="flex-1 flex items-center justify-between hover:bg-white/30 rounded-lg p-2 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3">
                            <CheckCircle2 size={24} className="text-green-600" />
                            <div>
                              <span className="font-semibold text-gray-800">{entry.listName}</span>
                              <span className="text-sm text-gray-600 block">{entry.totalTasks} Tasks • {formatDate(entry.completedAt)}</span>
                            </div>
                          </div>
                          {expandedHistory[entry.id] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                      </div>

                      {expandedHistory[entry.id] && (
                        <div className="mt-4 space-y-2 pl-9">
                          {entry.tasks.map((task) => (
                            <div key={task.id} className="flex items-start gap-3 bg-white/50 rounded-lg p-3">
                              <CheckCircle2 size={18} className="text-green-600 flex-shrink-0 mt-0.5" />
                              <span className="text-gray-700">{task.text}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {showProfile && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 relative">
            <button
              onClick={() => {
                setShowProfile(false);
                setIsEditingProfile(false);
              }}
              className="absolute top-4 right-4 p-2 hover:bg-red-200 cursor-pointer rounded-full transition-colors"
              title="Close"
            >
              <X color="#ff0000" />
            </button>

            <div className="text-center">
              <div className="relative inline-block mb-4 translate-x-[-10px] ">
                {user.avatarImage ? (
                  <img src={user.avatarImage} alt="Profile" className="w-30 h-30 rounded-full object-cover shadow-lg" />
                ) : (
                  <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                    {user.avatar}
                  </div>
                )}
                {isEditingProfile && (
                  <label className="absolute bottom-0 right-0 p-2 bg-purple-600 rounded-full cursor-pointer hover:bg-purple-700 shadow-lg">
                    <Camera size={16} className="text-white" />
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                )}
              </div>
              
              {isEditingProfile ? (
                <div className="space-y-4 mt-6">
                  <div>
                    <label className="block text-sm font-medium text-black mb-2 text-left">Name</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border-2 text-black border-gray-200 focus:border-purple-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-black mb-2 text-left">Email</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border-2 border-gray-200 text-black focus:border-purple-400 focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-3 pt-4">
                    <button onClick={saveProfile} className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                      Save Changes
                    </button>
                    <button
                      onClick={() => setIsEditingProfile(false)}
                      className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-gray-800">{user.name}</h2>
                  <p className="text-gray-500">{user.email}</p>
                  <p className="text-sm text-gray-400 mt-2">Member since {user.joinedDate}</p>

                  <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
                    <div className="text-sm text-gray-600 mb-2">Task Completion Rate</div>
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                            style={{ width: `${completionPercentage}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-2xl font-bold text-purple-600">{completionPercentage}%</div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                      <div>
                        <div className="text-lg font-bold text-gray-800">{stats.total}</div>
                        <div className="text-xs text-gray-500">Total</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-green-600">{stats.completed}</div>
                        <div className="text-xs text-gray-500">Done</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-blue-600">{stats.active}</div>
                        <div className="text-xs text-gray-500">Active</div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsEditingProfile(true)}
                    className="w-full mt-6 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center justify-center gap-2"
                  >
                    <Settings size={18} />
                    Edit Profile
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      
      {toast && (
        <div className={`fixed top-4 right-4 px-6 py-3 rounded-xl shadow-lg z-50 text-white ${
          toast.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
        }`}>
          {toast.message}
        </div>
      )}

      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="text-center flex-1">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Give Me Your Task
            </h1>
            <p className="text-gray-600">Organize your life, one task at a time</p>
          </div>
         
        </div>

        {stats.total > 0 && (
          <div className="mb-6 p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-800">Overall Progress</h3>
              <span className="text-2xl font-bold text-purple-600">{completionPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500" style={{ width: `${completionPercentage}%` }} />
            </div>
            <div className="flex justify-between text-sm text-gray-500 mt-2">
              <span>{stats.completed} completed</span>
              <span>{stats.active} remaining</span>
            </div>
          </div>
        )}

        {stats.total > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/20 hover:scale-105 transition-all">
              <div className="text-2xl font-bold text-purple-600">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Tasks</div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/20 hover:scale-105 transition-all">
              <div className="text-2xl font-bold text-blue-600">{stats.active}</div>
              <div className="text-sm text-gray-600">Active</div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/20 hover:scale-105 transition-all">
              <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
          </div>
        )}

        <div className="bg-white/80 backdrop-blur-sm rounded-3xl px-[140px] shadow-2xl border border-white/20 overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-purple-50/50 to-pink-50/50">
            <label className="block text-sm font-medium text-gray-700 mb-2">List Name</label>
            <input
              type="text"
              value={listName}
              onChange={(e) => setListName(e.target.value)}
              placeholder="Add Your Daily Tasks & Work Projects..."
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-400 focus:outline-none bg-white text-gray-800"
            />
          </div>

          <div className="p-6 border-b border-gray-100">
            <div className="flex gap-3">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTodo()}
                placeholder="Add a new task..."
                className="flex-1 px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-400 focus:outline-none bg-white text-gray-800"
              />
              <button
                onClick={addTodo}
                className="px-6 py-3 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 flex items-center gap-2 shadow-lg"
              >
                <Plus size={20} />
                Add
              </button>
            </div>
          </div>

          <div className="px-6 py-4 bg-gray-50/50 flex items-center justify-between gap-3">
            <div className="flex gap-2">
              {['all', 'active', 'completed'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-xl font-medium transition-all ${
                    filter === f
                      ? 'bg-purple-600 text-white shadow-lg'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            <div className="text-sm text-gray-500">
              {filteredTodos.length} {filteredTodos.length === 1 ? 'task' : 'tasks'}
            </div>
          </div>

          <div className="p-6 space-y-3 max-h-[500px] overflow-y-auto">
            {filteredTodos.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle2 size={64} className="mx-auto text-gray-400 opacity-50 mb-4" />
                <p className="text-gray-500 text-lg">
                  {filter === 'completed' ? 'No completed tasks yet' : 
                   filter === 'active' ? 'No active tasks' : 'No tasks yet'}
                </p>
              </div>
            ) : (
              filteredTodos.map((todo, index) => (
                <div
                  key={todo.id}
                  className={`group flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                    todo.completed
                      ? 'bg-green-50/50 border-green-200'
                      : 'bg-white border-gray-200'
                  }`}
                  style={{ animation: `slideIn 0.3s ease-out ${index * 0.05}s backwards` }}
                >
                  <button onClick={() => toggleTodo(todo.id)} className="flex-shrink-0 hover:scale-110 transition-transform">
                    {todo.completed ? (
                      <CheckCircle2 size={24} className="text-green-600" />
                    ) : (
                      <Circle size={24} className="text-gray-400 group-hover:text-purple-600" />
                    )}
                  </button>
                  
                  <div className="flex-1">
                    {editingId === todo.id ? (
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') saveEdit(todo.id);
                          if (e.key === 'Escape') cancelEdit();
                        }}
                        className="w-full px-3 py-1 rounded-lg border-2 border-purple-400 focus:outline-none text-green-500 bg-white"
                        autoFocus
                      />
                    ) : (
                      <>
                        <span className={`block ${todo.completed ? 'text-gray-500 line-through' : 'text-gray-800'}`}>
                          {todo.text}
                        </span>
                        <span className="text-xs text-gray-400 mt-1 block">
                          {todo.completed ? `Completed ${formatDate(todo.completedAt)}` : `Created ${formatDate(todo.createdAt)}`}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {editingId === todo.id ? (
                      <>
                        <button onClick={() => saveEdit(todo.id)} className="p-2 hover:bg-green-50 rounded-lg text-green-600">
                          <Check size={18} />
                        </button>
                        <button onClick={cancelEdit} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
                          <X size={18} />
                        </button>
                      </>
                    ) : (
                      <>
                      <button onClick={() => startEdit(todo.id, todo.text)} className="p-2 hover:bg-blue-50 rounded-lg text-blue-500">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => deleteTodo(todo.id)} className="p-2 hover:bg-red-50 rounded-lg text-red-500">
                          <Trash2 size={18} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="text-center mt-8 text-gray-500 text-sm">
          <p className=" leading-[124.5%] text-text-crl translate-y-[80px] text-[18px]  pb-[5px]  " >
          Copyright {TodoYear}. All rights Shahriar Noyon</p>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
     </div>
     

    </div>
  );
}