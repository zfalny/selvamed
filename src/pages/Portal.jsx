import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { BookOpen, LogOut, ChevronRight } from 'lucide-react';
import TopicViewer from '../components/TopicViewer';

export default function Portal() {
  const navigate = useNavigate();
  const [materias, setMaterias] = useState([]);
  const [selectedMateria, setSelectedMateria] = useState(null);
  const [topicos, setTopicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    loadProfileAndMaterias();
  }, []);

  const loadProfileAndMaterias = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: prof } = await supabase
      .from('profiles')
      .select('*, faculdade:faculdades(name), periodo:periodos(number)')
      .eq('id', user.id)
      .single();

    setProfile(prof);

    let query = supabase.from('materias').select('*').order('name');
    if (prof?.periodo_id) {
      query = query.eq('periodo_id', prof.periodo_id);
    }
    
    const { data } = await query;
    if (data) setMaterias(data);
    setLoading(false);
  };

  const loadTopicos = async (materiaId) => {
    const { data } = await supabase.from('topicos').select('*').eq('materia_id', materiaId).order('order');
    if (data) setTopicos(data);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (loading) return <div style={{ padding: '40px' }}>Carregando portal...</div>;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--surface-2)' }}>
      {/* Sidebar */}
      <div style={{ width: '280px', backgroundColor: 'var(--surface-1)', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)' }}>
          <h2 style={{ fontSize: '20px', margin: 0, color: 'var(--text-main)' }}>Portal do Aluno</h2>
          <p style={{ fontSize: '13px', color: 'var(--neutral)', marginTop: '4px', marginBottom: 0 }}>
            {profile?.faculdade?.name || 'Geral'} • {profile?.periodo?.number ? `${profile.periodo.number}º Período` : 'Todos os períodos'}
          </p>
        </div>
        
        <div style={{ padding: '16px', flex: 1, overflowY: 'auto' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--neutral)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', paddingLeft: '8px' }}>
            Disciplinas
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {materias.map(m => (
              <button
                key={m.id}
                onClick={() => {
                  setSelectedMateria(m);
                  loadTopicos(m.id);
                }}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 12px', borderRadius: '8px', border: 'none',
                  backgroundColor: selectedMateria?.id === m.id ? 'var(--primary-light)' : 'transparent',
                  color: selectedMateria?.id === m.id ? 'var(--primary)' : 'var(--text-main)',
                  cursor: 'pointer', textAlign: 'left', fontSize: '14px', fontWeight: selectedMateria?.id === m.id ? 600 : 400
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <BookOpen size={16} />
                  {m.name}
                </div>
                {selectedMateria?.id === m.id && <ChevronRight size={16} />}
              </button>
            ))}
          </div>
        </div>

        <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)' }}>
          <button 
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '14px', padding: '8px' }}
          >
            <LogOut size={16} /> Sair
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>
        {selectedMateria ? (
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>{selectedMateria.name}</h1>
            <p style={{ color: 'var(--neutral)', marginBottom: '40px' }}>Explore os conteúdos organizados da disciplina.</p>

            {topicos.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {topicos.map(t => (
                  <TopicViewer key={t.id} topico={t} />
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '60px', border: '1px dashed var(--border-color)', borderRadius: '12px' }}>
                <p style={{ color: 'var(--neutral)' }}>Nenhum tópico encontrado para esta disciplina.</p>
              </div>
            )}
          </div>
        ) : (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'var(--neutral)' }}>
            <BookOpen size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
            <p>Selecione uma disciplina no menu lateral para começar a estudar.</p>
          </div>
        )}
      </div>
    </div>
  );
}
