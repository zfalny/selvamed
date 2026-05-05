import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { LogOut, Users, Book, Settings, Plus, Edit2, Trash2, Folder, FileText, ChevronDown, ChevronRight, ArrowUp, ArrowDown } from 'lucide-react';
import ManageContentModal from '../components/ManageContentModal';

export default function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('content');
  const [materias, setMaterias] = useState([]);
  const [expandedMateria, setExpandedMateria] = useState(null);
  const [topicos, setTopicos] = useState({});
  const [users, setUsers] = useState([]);
  const [faculdades, setFaculdades] = useState([]);
  const [periodos, setPeriodos] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'aluno', faculdade_id: '', periodo_id: '' });
  const [managingTopico, setManagingTopico] = useState(null);

  useEffect(() => {
    loadMaterias();
    loadUsers();
    loadFaculdadesAndPeriodos();
  }, []);

  const loadFaculdadesAndPeriodos = async () => {
    const { data: f } = await supabase.from('faculdades').select('*');
    if (f) setFaculdades(f);
    const { data: p } = await supabase.from('periodos').select('*');
    if (p) setPeriodos(p);
  };

  const loadUsers = async () => {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (data) setUsers(data);
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    const loginEmail = newUser.email.includes('@') ? newUser.email : `${newUser.email}@selvamed.com`;
    
    // We use fetch to avoid logging out the current admin
    const url = `${import.meta.env.VITE_SUPABASE_URL}/auth/v1/signup`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: loginEmail,
        password: newUser.password,
        data: { 
          name: newUser.name, 
          role: newUser.role,
          faculdade_id: newUser.faculdade_id,
          periodo_id: newUser.periodo_id
        }
      })
    });
    
    if (res.ok) {
      alert('Usuário criado com sucesso!');
      setShowUserModal(false);
      setNewUser({ name: '', email: '', password: '', role: 'aluno', faculdade_id: '', periodo_id: '' });
      // Reload users after a small delay to allow trigger to run
      setTimeout(loadUsers, 1000);
    } else {
      const errorData = await res.json();
      alert('Erro ao criar usuário: ' + (errorData.msg || errorData.message || 'Desconhecido'));
    }
  };

  const toggleUserStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'ativo' ? 'suspenso' : 'ativo';
    await supabase.from('profiles').update({ status: newStatus }).eq('id', id);
    loadUsers();
  };

  const removeUser = async (id) => {
    if (window.confirm('Tem certeza que deseja remover este usuário do sistema? O acesso será revogado permanentemente.')) {
      await supabase.from('profiles').delete().eq('id', id);
      loadUsers();
    }
  };

  const loadMaterias = async () => {
    const { data } = await supabase.from('materias').select('*').order('name');
    if (data) setMaterias(data);
  };

  const loadTopicos = async (materiaId) => {
    if (expandedMateria === materiaId) {
      setExpandedMateria(null);
      return;
    }
    const { data } = await supabase.from('topicos').select('*').eq('materia_id', materiaId).order('order');
    if (data) {
      setTopicos({ ...topicos, [materiaId]: data });
      setExpandedMateria(materiaId);
    }
  };

  const moveTopico = async (materiaId, index, direction) => {
    const list = [...topicos[materiaId]];
    if (direction === -1 && index === 0) return;
    if (direction === 1 && index === list.length - 1) return;

    const current = list[index];
    const target = list[index + direction];
    
    // Fallback if 'order' is somehow not sequential
    const currentOrder = current.order || index + 1;
    const targetOrder = target.order || index + 1 + direction;

    current.order = targetOrder;
    target.order = currentOrder;

    list[index] = target;
    list[index + direction] = current;

    setTopicos({ ...topicos, [materiaId]: list });

    await supabase.from('topicos').update({ order: current.order }).eq('id', current.id);
    await supabase.from('topicos').update({ order: target.order }).eq('id', target.id);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const addMateria = async () => {
    const name = prompt('Nome da nova matéria:');
    if (!name) return;
    // Pega o primeiro período (UniCerrado)
    const { data: periodo } = await supabase.from('periodos').select('id').limit(1).single();
    if (periodo) {
      await supabase.from('materias').insert([{ name, periodo_id: periodo.id }]);
      loadMaterias();
    }
  };

  const renameMateria = async (id, currentName) => {
    const name = prompt('Novo nome da matéria:', currentName);
    if (!name) return;
    await supabase.from('materias').update({ name }).eq('id', id);
    loadMaterias();
  };

  const deleteMateria = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta matéria e todos os seus tópicos?')) {
      await supabase.from('materias').delete().eq('id', id);
      loadMaterias();
    }
  };

  const addTopico = async (materiaId) => {
    const name = prompt('Nome do novo tópico:');
    if (!name) return;
    const currentOrder = topicos[materiaId] ? topicos[materiaId].length + 1 : 1;
    await supabase.from('topicos').insert([{ name, materia_id: materiaId, order: currentOrder }]);
    const { data } = await supabase.from('topicos').select('*').eq('materia_id', materiaId).order('order');
    setTopicos({ ...topicos, [materiaId]: data });
  };

  const deleteTopico = async (materiaId, topicoId) => {
    if (window.confirm('Excluir este tópico?')) {
      await supabase.from('topicos').delete().eq('id', topicoId);
      const { data } = await supabase.from('topicos').select('*').eq('materia_id', materiaId).order('order');
      setTopicos({ ...topicos, [materiaId]: data });
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--surface-2)' }}>
      {/* Sidebar Admin */}
      <div style={{ width: '280px', backgroundColor: '#111827', color: '#fff', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '24px', borderBottom: '1px solid #374151' }}>
          <h2 style={{ fontSize: '20px', margin: 0, color: '#10b981' }}>SelvaMed Admin</h2>
          <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>Logado como o7IY24</div>
        </div>
        
        <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button onClick={() => setActiveTab('content')} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'content' ? '#1f2937' : 'transparent', color: '#fff', cursor: 'pointer', textAlign: 'left', fontWeight: activeTab === 'content' ? 600 : 400 }}>
            <Book size={18} /> Conteúdo Acadêmico
          </button>
          <button onClick={() => setActiveTab('users')} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'users' ? '#1f2937' : 'transparent', color: '#fff', cursor: 'pointer', textAlign: 'left', fontWeight: activeTab === 'users' ? 600 : 400 }}>
            <Users size={18} /> Usuários
          </button>
        </div>

        <div style={{ padding: '16px', borderTop: '1px solid #374151' }}>
          <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#9ca3af', background: 'transparent', border: 'none', cursor: 'pointer', padding: '8px' }}>
            <LogOut size={18} /> Sair
          </button>
        </div>
      </div>

      {/* Main Content Admin */}
      <div style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '32px' }}>
          {activeTab === 'content' ? 'Gestão de Conteúdo (Classroom)' : 'Gestão de Usuários'}
        </h1>

        {activeTab === 'content' && (
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ margin: 0 }}>UniCerrado</h2>
                <p style={{ color: 'var(--neutral)', margin: 0 }}>1º Período</p>
              </div>
              <button onClick={addMateria} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '40px' }}>
                <Plus size={16} /> Nova Matéria
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {materias.map(m => (
                <div key={m.id} style={{ border: '1px solid var(--border-color)', borderRadius: '8px', backgroundColor: 'var(--surface-1)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px' }}>
                    <div 
                      onClick={() => loadTopicos(m.id)}
                      style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', flex: 1, fontWeight: 600 }}
                    >
                      {expandedMateria === m.id ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                      <Folder size={20} color="var(--primary)" />
                      {m.name}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => renameMateria(m.id, m.name)} className="btn btn-secondary" style={{ padding: '6px', height: 'auto' }}><Edit2 size={16} /></button>
                      <button onClick={() => deleteMateria(m.id)} className="btn btn-secondary" style={{ padding: '6px', height: 'auto', color: 'var(--danger)' }}><Trash2 size={16} /></button>
                    </div>
                  </div>

                  {expandedMateria === m.id && topicos[m.id] && (
                    <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--surface-2)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h4 style={{ margin: 0 }}>Tópicos da Matéria</h4>
                        <button onClick={() => addTopico(m.id)} className="btn btn-secondary" style={{ fontSize: '13px', padding: '4px 12px', height: 'auto' }}>+ Add Tópico</button>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {topicos[m.id].map((t, idx) => (
                          <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', backgroundColor: 'var(--surface-1)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <FileText size={16} color="var(--neutral)" />
                              <span style={{ fontSize: '14px' }}>{t.name}</span>
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button onClick={() => moveTopico(m.id, idx, -1)} disabled={idx === 0} className="btn btn-secondary" style={{ padding: '4px', height: 'auto', opacity: idx === 0 ? 0.3 : 1 }}><ArrowUp size={14} /></button>
                              <button onClick={() => moveTopico(m.id, idx, 1)} disabled={idx === topicos[m.id].length - 1} className="btn btn-secondary" style={{ padding: '4px', height: 'auto', opacity: idx === topicos[m.id].length - 1 ? 0.3 : 1 }}><ArrowDown size={14} /></button>
                              <button onClick={() => setManagingTopico(t)} className="btn btn-secondary" style={{ fontSize: '12px', padding: '4px 8px', height: 'auto' }}>Gerenciar Conteúdo</button>
                              <button onClick={() => deleteTopico(m.id, t.id)} className="btn btn-secondary" style={{ padding: '4px', height: 'auto', color: 'var(--danger)' }}><Trash2 size={14} /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0 }}>Usuários Cadastrados</h2>
              <button onClick={() => setShowUserModal(true)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '40px' }}>
                <Plus size={16} /> Adicionar Usuário
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--neutral)' }}>
                    <th style={{ padding: '12px' }}>Nome</th>
                    <th style={{ padding: '12px' }}>E-mail/Usuário</th>
                    <th style={{ padding: '12px' }}>Role</th>
                    <th style={{ padding: '12px' }}>Status</th>
                    <th style={{ padding: '12px' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '12px', fontWeight: 500 }}>{u.name || '-'}</td>
                      <td style={{ padding: '12px', color: 'var(--neutral)' }}>{u.email}</td>
                      <td style={{ padding: '12px' }}>
                        <span className="badge" style={{ backgroundColor: u.role === 'admin' ? 'rgba(245, 155, 35, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: u.role === 'admin' ? 'var(--warning)' : 'var(--success)', borderColor: 'transparent', margin: 0 }}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span className="badge" style={{ backgroundColor: u.status === 'ativo' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: u.status === 'ativo' ? 'var(--success)' : 'var(--error)', borderColor: 'transparent', margin: 0 }}>
                          {u.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => toggleUserStatus(u.id, u.status)} className="btn btn-secondary" style={{ padding: '6px 12px', height: 'auto', fontSize: '12px' }}>
                            {u.status === 'ativo' ? 'Suspender' : 'Reativar'}
                          </button>
                          <button onClick={() => removeUser(u.id)} className="btn btn-secondary" style={{ padding: '6px', height: 'auto', color: 'var(--danger)' }}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal de Adicionar Usuário */}
        <div className={`modal-overlay ${showUserModal ? 'open' : ''}`}>
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <button className="modal-close" onClick={() => setShowUserModal(false)}>×</button>
            <h2 style={{ marginBottom: '24px', fontSize: '24px' }}>Novo Usuário</h2>

            <form onSubmit={handleAddUser}>
              <div className="form-group">
                <label className="form-label">Nome</label>
                <input required type="text" className="form-control" value={newUser.name} onChange={e => setNewUser({ ...newUser, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Usuário ou E-mail</label>
                <input required type="text" className="form-control" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Senha</label>
                <input required type="text" className="form-control" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Faculdade</label>
                <select className="form-control" value={newUser.faculdade_id} onChange={e => setNewUser({ ...newUser, faculdade_id: e.target.value })}>
                  <option value="">Nenhuma / Omitir</option>
                  {faculdades.map(f => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Período</label>
                <select className="form-control" value={newUser.periodo_id} onChange={e => setNewUser({ ...newUser, periodo_id: e.target.value })}>
                  <option value="">Nenhum / Omitir</option>
                  {periodos.filter(p => !newUser.faculdade_id || p.faculdade_id === newUser.faculdade_id).map(p => (
                    <option key={p.id} value={p.id}>{p.number}º Período</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">Tipo de Acesso (Role)</label>
                <select className="form-control" value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })}>
                  <option value="aluno">Aluno</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <button type="submit" className="btn btn-full btn-highlight">Criar Usuário</button>
            </form>
          </div>
        </div>
        
        {managingTopico && (
          <ManageContentModal 
            topico={managingTopico} 
            onClose={() => setManagingTopico(null)} 
          />
        )}
      </div>
    </div>
  );
}
