import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Video, FileText, File, Image, ChevronDown, ChevronRight, CheckCircle2, XCircle, PlaySquare } from 'lucide-react';

export default function TopicViewer({ topico }) {
  const [expanded, setExpanded] = useState(false);
  const [conteudos, setConteudos] = useState([]);
  const [questoes, setQuestoes] = useState([]);
  const [loading, setLoading] = useState(false);

  // Question navigation states
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [stats, setStats] = useState({ correct: 0, incorrect: 0 });

  useEffect(() => {
    if (expanded && !loading && conteudos.length === 0 && questoes.length === 0) {
      loadData();
    }
  }, [expanded]);

  const loadData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data: c } = await supabase.from('conteudos').select('*').eq('topico_id', topico.id).order('created_at');
    if (c) setConteudos(c);
    
    const { data: q } = await supabase.from('questoes').select('*').eq('topico_id', topico.id).order('created_at');
    if (q) setQuestoes(q);

    if (user) {
      // Load progress
      const { data: progress } = await supabase.from('user_topic_progress').select('current_question_idx').eq('user_id', user.id).eq('topico_id', topico.id).single();
      if (progress) {
        setCurrentQuestionIdx(progress.current_question_idx);
      }

      // Load answers
      const { data: answers } = await supabase.from('user_answers').select('questao_id, selected_option, is_correct').eq('user_id', user.id).eq('topico_id', topico.id);
      if (answers) {
        const ansMap = {};
        let corr = 0; let incorr = 0;
        answers.forEach(a => {
          ansMap[a.questao_id] = a.selected_option;
          if (a.is_correct) corr++; else incorr++;
        });
        setSelectedAnswers(ansMap);
        setStats({ correct: corr, incorrect: incorr });
      }
    }
    
    setLoading(false);
  };

  const handleAnswerSelect = async (questionId, optionId, isCorrect) => {
    if (!selectedAnswers[questionId]) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const newAnsMap = { ...selectedAnswers, [questionId]: optionId };
      setSelectedAnswers(newAnsMap);
      
      setStats(prev => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        incorrect: prev.incorrect + (!isCorrect ? 1 : 0)
      }));

      // Upsert answer
      await supabase.from('user_answers').upsert({
        user_id: user.id,
        questao_id: questionId,
        topico_id: topico.id,
        selected_option: optionId,
        is_correct: isCorrect
      }, { onConflict: 'user_id, questao_id' });
    }
  };

  const changeQuestion = async (delta) => {
    const newIdx = currentQuestionIdx + delta;
    setCurrentQuestionIdx(newIdx);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('user_topic_progress').upsert({
        user_id: user.id,
        topico_id: topico.id,
        current_question_idx: newIdx,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id, topico_id' });
    }
  };

  return (
    <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
      <div 
        onClick={() => setExpanded(!expanded)} 
        style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: expanded ? 'var(--surface-2)' : 'var(--surface-1)' }}
      >
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
          {expanded ? <ChevronDown size={20} color="var(--primary)" /> : <ChevronRight size={20} color="var(--neutral)" />}
          {topico.name}
        </h3>
      </div>

      {expanded && (
        <div style={{ padding: '24px', borderTop: '1px solid var(--border-color)' }}>
          {loading ? (
            <p style={{ color: 'var(--neutral)' }}>Carregando conteúdos...</p>
          ) : (
            <>
              {conteudos.length === 0 && questoes.length === 0 && (
                <p style={{ color: 'var(--neutral)' }}>Nenhum material adicionado a este tópico ainda.</p>
              )}

              {conteudos.length > 0 && (
                <div style={{ marginBottom: '32px' }}>
                  <h4 style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>Materiais de Estudo</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {conteudos.map(c => (
                      <div key={c.id} style={{ display: 'flex', flexDirection: 'column', padding: '20px', border: '1px solid var(--border-color)', borderRadius: '12px', backgroundColor: 'var(--surface-1)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
                          <div style={{ width: '40px', height: '40px', backgroundColor: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FileText size={20} color="#fff" />
                          </div>
                          <h4 style={{ margin: 0, fontSize: '18px' }}>{c.title}</h4>
                        </div>
                        
                        {c.text_content && (
                          <div style={{ color: 'var(--text-main)', whiteSpace: 'pre-wrap', fontSize: '14px', marginBottom: '16px', paddingLeft: '56px' }}>
                            {c.text_content}
                          </div>
                        )}

                        {c.attachments && c.attachments.length > 0 && (
                          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', paddingLeft: '56px' }}>
                            {c.attachments.map((att, idx) => {
                              if (att.type === 'youtube' && att.videoId) {
                                return (
                                  <div key={idx} style={{ width: '100%', maxWidth: '600px', margin: '8px 0', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                                    <iframe width="100%" height="340" src={`https://www.youtube.com/embed/${att.videoId}`} title={att.name} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                                  </div>
                                );
                              }
                              
                              if (att.type === 'drive') {
                                const driveIdMatch = att.url.match(/d\/([a-zA-Z0-9_-]+)/);
                                if (driveIdMatch && driveIdMatch[1]) {
                                  const embedUrl = `https://drive.google.com/file/d/${driveIdMatch[1]}/preview`;
                                  return (
                                    <div key={idx} style={{ width: '100%', maxWidth: '600px', height: '400px', margin: '8px 0', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                                      <iframe src={embedUrl} width="100%" height="100%" allow="autoplay" frameBorder="0"></iframe>
                                    </div>
                                  );
                                }
                              }

                              return (
                                <a 
                                  key={idx} 
                                  href={att.url} 
                                  target="_blank" 
                                  rel="noreferrer" 
                                  style={{ display: 'flex', flexDirection: 'row', width: '320px', height: '80px', border: '1px solid var(--border-color)', borderRadius: '8px', textDecoration: 'none', color: 'var(--text-main)', backgroundColor: 'var(--surface-1)', overflow: 'hidden' }}
                                >
                                  {/* Thumbnail side */}
                                  <div style={{ width: '100px', height: '100%', backgroundColor: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid var(--border-color)' }}>
                                    {att.type === 'drive' ? (
                                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M12 2L4 16H10.5L18.5 2H12Z" fill="#FFC107"/><path d="M18.5 2L12 13.5H20.5L22 10.5L18.5 2Z" fill="#1976D2"/><path d="M4 16L7.5 22H20.5L17 16H4Z" fill="#4CAF50"/></svg>
                                    ) : att.type === 'youtube' ? (
                                      <PlaySquare size={28} color="#FF0000" />
                                    ) : (
                                      <File size={28} color="#5f6368" />
                                    )}
                                  </div>
                                  
                                  {/* Content side */}
                                  <div style={{ flex: 1, padding: '12px', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'hidden' }}>
                                    <span style={{ fontSize: '13px', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{att.name || 'Anexo'}</span>
                                    <span style={{ fontSize: '11px', color: 'var(--neutral)', marginTop: '4px', textTransform: 'uppercase' }}>{att.type === 'upload' ? 'Arquivo' : 'Link'}</span>
                                  </div>
                                </a>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {questoes.length > 0 && (
                <div>
                  <h4 style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>Lista de Questões</h4>
                  <div style={{ padding: '24px', border: '1px solid var(--border-color)', borderRadius: '8px', backgroundColor: 'var(--surface-1)' }}>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600, color: 'var(--primary)' }}>Questão {currentQuestionIdx + 1} de {questoes.length}</span>
                        <span style={{ fontSize: '13px', color: 'var(--neutral)' }}>
                          Desempenho: <span style={{ color: 'var(--success)', fontWeight: 600 }}>{stats.correct} acertos</span> / <span style={{ color: 'var(--error)', fontWeight: 600 }}>{stats.incorrect} erros</span>
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          disabled={currentQuestionIdx === 0}
                          onClick={() => changeQuestion(-1)}
                          className="btn btn-secondary" style={{ padding: '6px 12px' }}
                        >Anterior</button>
                        <button 
                          disabled={currentQuestionIdx === questoes.length - 1}
                          onClick={() => changeQuestion(1)}
                          className="btn btn-secondary" style={{ padding: '6px 12px' }}
                        >Próxima</button>
                      </div>
                    </div>

                    {(() => {
                      const q = questoes[currentQuestionIdx];
                      const answeredId = selectedAnswers[q.id];
                      const isCorrect = answeredId === q.correct_option;

                      return (
                        <div>
                          <p style={{ fontSize: '16px', fontWeight: 500, marginBottom: '16px', whiteSpace: 'pre-wrap' }}>{q.enunciado}</p>
                          {q.image_url && (
                            <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
                              <img src={q.image_url} alt="Imagem da questão" style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                            </div>
                          )}
                          {q.enunciado_parte2 && (
                            <p style={{ fontSize: '16px', fontWeight: 500, marginBottom: '24px', whiteSpace: 'pre-wrap' }}>{q.enunciado_parte2}</p>
                          )}
                          
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {q.options.map(opt => {
                              let bg = 'var(--surface-2)';
                              let border = '1px solid var(--border-color)';
                              let icon = null;
                              
                              const isThisOptionAnswered = answeredId === opt.id;
                              const isThisOptionCorrect = opt.id === q.correct_option;

                              if (answeredId) {
                                if (isThisOptionCorrect) {
                                  bg = 'rgba(16, 185, 129, 0.1)';
                                  border = '1px solid var(--success)';
                                  icon = <CheckCircle2 size={18} color="var(--success)" />;
                                } else if (isThisOptionAnswered) {
                                  bg = 'rgba(239, 68, 68, 0.1)';
                                  border = '1px solid var(--error)';
                                  icon = <XCircle size={18} color="var(--error)" />;
                                }
                              }

                              return (
                                <div key={opt.id} style={{ display: 'flex', flexDirection: 'column' }}>
                                  <button
                                    disabled={!!answeredId}
                                    onClick={() => handleAnswerSelect(q.id, opt.id, isThisOptionCorrect)}
                                    style={{
                                      display: 'flex', alignItems: 'center', gap: '12px',
                                      padding: '16px', backgroundColor: bg, border: border, borderRadius: '8px',
                                      textAlign: 'left', cursor: answeredId ? 'default' : 'pointer', transition: 'all 0.2s',
                                      fontSize: '15px'
                                    }}
                                  >
                                    <span style={{ fontWeight: 600, color: 'var(--text-secondary)', width: '24px' }}>{opt.id}.</span>
                                    <span style={{ flex: 1, color: 'var(--text-main)' }}>{opt.text}</span>
                                    {icon}
                                  </button>
                                  
                                  {/* Inline Feedback */}
                                  {answeredId && isThisOptionAnswered && (
                                    <div style={{ marginTop: '8px', padding: '12px', borderRadius: '8px', backgroundColor: isThisOptionCorrect ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', borderLeft: `4px solid ${isThisOptionCorrect ? 'var(--success)' : 'var(--error)'}` }}>
                                      <p style={{ margin: 0, fontSize: '14px', color: isThisOptionCorrect ? 'var(--success)' : 'var(--error)' }}>{opt.feedback}</p>
                                    </div>
                                  )}
                                  {answeredId && !isThisOptionAnswered && isThisOptionCorrect && (
                                    <div style={{ marginTop: '8px', padding: '12px', borderRadius: '8px', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderLeft: '4px solid var(--success)' }}>
                                      <p style={{ margin: 0, fontSize: '14px', color: 'var(--success)' }}><strong>Resposta correta:</strong> {opt.feedback}</p>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
