import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { X, Trash2, Video, FileText, File, Image as ImageIcon, Link as LinkIcon, PlaySquare, Plus, UploadCloud, Type, Bold, Italic, Underline, List, Book, Loader2 } from 'lucide-react';

export default function ManageContentModal({ topico, onClose }) {
  const [conteudos, setConteudos] = useState([]);
  const [questoes, setQuestoes] = useState([]);
  const [view, setView] = useState('list'); // 'list' | 'addMaterial' | 'addQuestion'
  
  // States for new Material
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState([]); // { type: 'link'|'youtube'|'drive'|'upload', url: '', name: '', videoId?: '' }
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  
  // States for new Question
  const [newQuestion, setNewQuestion] = useState({
    enunciado: '',
    image_url: '',
    enunciado_parte2: '',
    optionA: '', optionB: '', optionC: '', optionD: '', optionE: '',
    feedbackA: '', feedbackB: '', feedbackC: '', feedbackD: '', feedbackE: '',
    correctOption: 'A'
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const questionImageRef = useRef(null);

  useEffect(() => {
    loadData();
  }, [topico]);

  const loadData = async () => {
    const { data: c } = await supabase.from('conteudos').select('*').eq('topico_id', topico.id).order('created_at', { ascending: false });
    if (c) setConteudos(c);
    
    const { data: q } = await supabase.from('questoes').select('*').eq('topico_id', topico.id).order('created_at', { ascending: false });
    if (q) setQuestoes(q);
  };

  const handlePostMaterial = async () => {
    if (!title.trim()) {
      alert("O título é obrigatório.");
      return;
    }
    await supabase.from('conteudos').insert([{ 
      topico_id: topico.id,
      title: title,
      text_content: description,
      type: 'material',
      attachments: attachments
    }]);
    
    setTitle('');
    setDescription('');
    setAttachments([]);
    setView('list');
    loadData();
  };

  const handleAddAttachment = (type) => {
    let url = prompt(`Digite o link para o ${type}:`);
    if (!url) return;
    
    if (type === 'youtube') {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
      const match = url.match(regExp);
      const videoId = (match && match[2].length === 11) ? match[2] : null;
      setAttachments([...attachments, { type, url, name: 'Vídeo do YouTube', videoId }]);
    } else if (type === 'drive') {
      setAttachments([...attachments, { type, url, name: 'Arquivo do Google Drive' }]);
    } else {
      let domain = url;
      try { domain = new URL(url).hostname; } catch(e){}
      setAttachments([...attachments, { type, url, name: domain }]);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `${topico.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('arquivos')
      .upload(filePath, file);

    if (uploadError) {
      alert('Erro no upload: ' + uploadError.message);
      setUploading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('arquivos')
      .getPublicUrl(filePath);

    setAttachments(prev => [...prev, { type: 'upload', url: publicUrl, name: file.name }]);
    setUploading(false);
  };

  const handleQuestionImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploadingImage(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `img_${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `questoes/${topico.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('arquivos')
      .upload(filePath, file);

    if (uploadError) {
      alert('Erro no upload da imagem: ' + uploadError.message);
      setUploadingImage(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('arquivos')
      .getPublicUrl(filePath);

    setNewQuestion(prev => ({ ...prev, image_url: publicUrl }));
    setUploadingImage(false);
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    const options = [
      { id: 'A', text: newQuestion.optionA, feedback: newQuestion.feedbackA },
      { id: 'B', text: newQuestion.optionB, feedback: newQuestion.feedbackB },
      { id: 'C', text: newQuestion.optionC, feedback: newQuestion.feedbackC },
      { id: 'D', text: newQuestion.optionD, feedback: newQuestion.feedbackD },
    ];
    if (newQuestion.optionE) {
      options.push({ id: 'E', text: newQuestion.optionE, feedback: newQuestion.feedbackE });
    }
    
    await supabase.from('questoes').insert([{
      topico_id: topico.id,
      enunciado: newQuestion.enunciado,
      image_url: newQuestion.image_url || null,
      enunciado_parte2: newQuestion.enunciado_parte2 || null,
      options: options,
      correct_option: newQuestion.correctOption
    }]);
    setNewQuestion({
      enunciado: '', image_url: '', enunciado_parte2: '',
      optionA: '', optionB: '', optionC: '', optionD: '', optionE: '',
      feedbackA: '', feedbackB: '', feedbackC: '', feedbackD: '', feedbackE: '',
      correctOption: 'A'
    });
    setView('list');
    loadData();
  };

  const deleteContent = async (id) => {
    await supabase.from('conteudos').delete().eq('id', id);
    loadData();
  };

  const deleteQuestion = async (id) => {
    await supabase.from('questoes').delete().eq('id', id);
    loadData();
  };

  const removeAttachment = (index) => {
    const newAtt = [...attachments];
    newAtt.splice(index, 1);
    setAttachments(newAtt);
  };

  if (view === 'addMaterial') {
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#f8f9fa', zIndex: 2000, display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', backgroundColor: '#fff', borderBottom: '1px solid #e0e0e0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button onClick={() => setView('list')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px', color: '#5f6368', borderRadius: '50%' }} className="hover-bg">
              <X size={24} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '32px', height: '32px', backgroundColor: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText size={18} color="#fff" />
              </div>
              <span style={{ fontSize: '20px', color: '#3c4043' }}>Material</span>
            </div>
          </div>
          <button onClick={handlePostMaterial} style={{ backgroundColor: 'var(--primary)', color: '#fff', border: 'none', padding: '8px 24px', borderRadius: '4px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
            Postar
          </button>
        </div>

        {/* Content Area */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Left Column */}
          <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Title and Description */}
              <div style={{ backgroundColor: '#fff', border: '1px solid #dadce0', borderRadius: '8px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ backgroundColor: '#f1f3f4', borderRadius: '4px', padding: '12px 16px', borderBottom: '2px solid var(--primary)' }}>
                  <input 
                    placeholder="Título *"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    style={{ border: 'none', background: 'transparent', width: '100%', outline: 'none', fontSize: '16px', color: '#3c4043' }}
                  />
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <textarea 
                    placeholder="Descrição (opcional)"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    style={{ border: 'none', backgroundColor: '#f8f9fa', padding: '16px', borderRadius: '4px 4px 0 0', width: '100%', minHeight: '150px', outline: 'none', fontSize: '14px', resize: 'vertical' }}
                  />
                  <div style={{ display: 'flex', gap: '16px', padding: '8px 16px', backgroundColor: '#f8f9fa', borderTop: '1px solid #dadce0', borderRadius: '0 0 4px 4px', color: '#5f6368' }}>
                    <Bold size={18} style={{ cursor: 'pointer' }} />
                    <Italic size={18} style={{ cursor: 'pointer' }} />
                    <Underline size={18} style={{ cursor: 'pointer' }} />
                    <List size={18} style={{ cursor: 'pointer' }} />
                    <Trash2 size={18} style={{ cursor: 'pointer', marginLeft: 'auto' }} onClick={() => setDescription('')} />
                  </div>
                </div>
              </div>

              {/* Attachments Section */}
              <div style={{ backgroundColor: '#fff', border: '1px solid #dadce0', borderRadius: '8px', padding: '24px' }}>
                <h4 style={{ margin: '0 0 16px 0', color: '#3c4043', fontWeight: 500 }}>Anexar</h4>
                <div style={{ display: 'flex', gap: '24px', justifyContent: 'center', padding: '16px 0' }}>
                  <button onClick={() => handleAddAttachment('drive')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#3c4043' }}>
                    <div style={{ width: '48px', height: '48px', border: '1px solid #dadce0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 2L4 16H10.5L18.5 2H12Z" fill="#FFC107"/><path d="M18.5 2L12 13.5H20.5L22 10.5L18.5 2Z" fill="#1976D2"/><path d="M4 16L7.5 22H20.5L17 16H4Z" fill="#4CAF50"/></svg>
                    </div>
                    <span style={{ fontSize: '13px' }}>Drive</span>
                  </button>
                  <button onClick={() => handleAddAttachment('youtube')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#3c4043' }}>
                    <div style={{ width: '48px', height: '48px', border: '1px solid #dadce0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <PlaySquare size={24} color="#FF0000" />
                    </div>
                    <span style={{ fontSize: '13px' }}>YouTube</span>
                  </button>
                  <button onClick={() => fileInputRef.current?.click()} disabled={uploading} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', background: 'none', border: 'none', cursor: uploading ? 'not-allowed' : 'pointer', color: '#3c4043' }}>
                    <div style={{ width: '48px', height: '48px', border: '1px solid #dadce0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {uploading ? <Loader2 size={24} color="#5f6368" className="spin" /> : <UploadCloud size={24} color="#5f6368" />}
                    </div>
                    <span style={{ fontSize: '13px' }}>{uploading ? 'Enviando...' : 'Fazer upload'}</span>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} style={{ display: 'none' }} />
                  </button>
                  <button onClick={() => handleAddAttachment('link')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#3c4043' }}>
                    <div style={{ width: '48px', height: '48px', border: '1px solid #dadce0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <LinkIcon size={24} color="#5f6368" />
                    </div>
                    <span style={{ fontSize: '13px' }}>Link</span>
                  </button>
                </div>

                {/* Attached Items List */}
                {attachments.length > 0 && (
                  <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '16px' }}>
                    {attachments.map((att, idx) => (
                      <div key={idx} style={{ display: 'flex', flexDirection: 'row', width: '320px', height: '80px', border: '1px solid #dadce0', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#fff', position: 'relative' }}>
                        <button onClick={() => removeAttachment(idx)} style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(255,255,255,0.9)', border: 'none', borderRadius: '50%', cursor: 'pointer', padding: '4px', zIndex: 10 }}>
                          <X size={14} color="#5f6368" />
                        </button>
                        
                        {/* Thumbnail side */}
                        <div style={{ width: '120px', height: '100%', backgroundColor: '#f1f3f4', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid #dadce0', overflow: 'hidden' }}>
                          {att.type === 'youtube' && att.videoId ? (
                            <img src={`https://img.youtube.com/vi/${att.videoId}/mqdefault.jpg`} alt="Thumbnail" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : att.type === 'drive' ? (
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none"><path d="M12 2L4 16H10.5L18.5 2H12Z" fill="#FFC107"/><path d="M18.5 2L12 13.5H20.5L22 10.5L18.5 2Z" fill="#1976D2"/><path d="M4 16L7.5 22H20.5L17 16H4Z" fill="#4CAF50"/></svg>
                          ) : (
                            <FileText size={32} color="#5f6368" />
                          )}
                        </div>
                        
                        {/* Content side */}
                        <div style={{ flex: 1, padding: '12px', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'hidden' }}>
                          <span style={{ fontSize: '13px', fontWeight: 500, color: '#3c4043', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{att.name}</span>
                          <span style={{ fontSize: '11px', color: '#5f6368', marginTop: '4px', textTransform: 'uppercase' }}>{att.type}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div style={{ width: '300px', borderLeft: '1px solid #e0e0e0', backgroundColor: '#fff', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#5f6368', marginBottom: '8px', fontWeight: 600 }}>Para</label>
              <select style={{ width: '100%', padding: '12px', backgroundColor: '#f1f3f4', border: 'none', borderRadius: '4px', borderBottom: '1px solid #5f6368', outline: 'none' }}>
                <option>Todos os estudantes</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#5f6368', marginBottom: '8px', fontWeight: 600 }}>Tema</label>
              <select style={{ width: '100%', padding: '12px', backgroundColor: '#f1f3f4', border: 'none', borderRadius: '4px', borderBottom: '1px solid #5f6368', outline: 'none' }}>
                <option>{topico.name}</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // view === 'list' or 'addQuestion'
  return (
    <div className="modal-overlay open" style={{ zIndex: 1000 }}>
      <div className="modal-content" style={{ maxWidth: '900px', width: '90%', maxHeight: '90vh', overflowY: 'auto', padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Book size={24} />
            </div>
            <h2 style={{ margin: 0, fontSize: '24px' }}>Gerenciar Tema: {topico.name}</h2>
          </div>
          <button className="modal-close" onClick={onClose} style={{ position: 'static' }}><X size={24} /></button>
        </div>

        {view === 'list' && (
          <div>
            <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
              <button onClick={() => setView('addMaterial')} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '48px', padding: '0 24px', borderRadius: '24px' }}>
                <Plus size={18} /> Criar Material
              </button>
              <button onClick={() => setView('addQuestion')} className="btn btn-highlight" style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '48px', padding: '0 24px', borderRadius: '24px' }}>
                <Plus size={18} /> Criar Questão
              </button>
            </div>

            <div className="grid-2" style={{ gap: '24px' }}>
              {/* Materiais Column */}
              <div>
                <h3 style={{ marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Materiais ({conteudos.length})</h3>
                {conteudos.length === 0 && <p style={{ color: 'var(--neutral)', fontSize: '14px' }}>Nenhum material postado.</p>}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {conteudos.map(c => (
                    <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px', backgroundColor: 'var(--surface-1)' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                          <div style={{ width: '32px', height: '32px', backgroundColor: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FileText size={16} color="#fff" />
                          </div>
                          <span style={{ fontWeight: 600, fontSize: '15px' }}>{c.title}</span>
                        </div>
                        {c.text_content && <p style={{ fontSize: '13px', color: 'var(--neutral)', margin: '0 0 12px 44px' }}>{c.text_content.substring(0, 100)}...</p>}
                        {c.attachments && c.attachments.length > 0 && (
                          <div style={{ display: 'flex', gap: '8px', marginLeft: '44px', flexWrap: 'wrap' }}>
                            {c.attachments.map((a, i) => (
                              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', padding: '4px 8px', backgroundColor: 'var(--surface-2)', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
                                {a.type === 'youtube' ? <PlaySquare size={12} color="#FF0000"/> : <LinkIcon size={12}/>}
                                Anexo
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <button onClick={() => deleteContent(c.id)} className="btn btn-secondary" style={{ color: 'var(--danger)', padding: '6px', height: 'auto', border: 'none', background: 'transparent' }}><Trash2 size={18}/></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Questoes Column */}
              <div>
                <h3 style={{ marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Questões ({questoes.length})</h3>
                {questoes.length === 0 && <p style={{ color: 'var(--neutral)', fontSize: '14px' }}>Nenhuma questão cadastrada.</p>}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {questoes.map((q, idx) => (
                    <div key={q.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px', backgroundColor: 'var(--surface-1)' }}>
                      <div style={{ display: 'flex', gap: '12px' }}>
                        <div style={{ width: '32px', height: '32px', backgroundColor: 'var(--warning)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold' }}>
                          Q
                        </div>
                        <div>
                          <span style={{ fontWeight: 600, fontSize: '14px', display: 'block', marginBottom: '4px' }}>Questão {idx + 1}</span>
                          <span style={{ fontSize: '13px', color: 'var(--neutral)' }}>{q.enunciado.substring(0, 80)}...</span>
                        </div>
                      </div>
                      <button onClick={() => deleteQuestion(q.id)} className="btn btn-secondary" style={{ color: 'var(--danger)', padding: '6px', height: 'auto', border: 'none', background: 'transparent' }}><Trash2 size={18}/></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'addQuestion' && (
          <form onSubmit={handleAddQuestion}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <button type="button" onClick={() => setView('list')} className="btn btn-secondary" style={{ padding: '8px' }}><X size={20}/></button>
              <h3 style={{ margin: 0 }}>Criar Nova Questão</h3>
            </div>
            
            <div className="form-group">
              <label className="form-label">Enunciado (Parte 1)</label>
              <textarea required className="form-control" rows="3" value={newQuestion.enunciado} onChange={e => setNewQuestion({...newQuestion, enunciado: e.target.value})} placeholder="Digite a pergunta aqui..." />
            </div>

            <div className="form-group">
              <label className="form-label">Imagem da Questão (Opcional)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <button type="button" onClick={() => questionImageRef.current?.click()} disabled={uploadingImage} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {uploadingImage ? <Loader2 size={16} className="spin" /> : <UploadCloud size={16} />}
                  {uploadingImage ? 'Enviando Imagem...' : 'Anexar Imagem'}
                </button>
                <input type="file" accept="image/*" ref={questionImageRef} onChange={handleQuestionImageUpload} style={{ display: 'none' }} />
                {newQuestion.image_url && (
                  <span style={{ fontSize: '13px', color: 'var(--success)' }}>Imagem anexada com sucesso.</span>
                )}
              </div>
              {newQuestion.image_url && (
                <div style={{ marginTop: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px', display: 'inline-block' }}>
                  <img src={newQuestion.image_url} alt="Prévia" style={{ maxHeight: '100px', maxWidth: '100%', borderRadius: '4px' }} />
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Enunciado (Parte 2 - Opcional, fica abaixo da imagem)</label>
              <textarea className="form-control" rows="2" value={newQuestion.enunciado_parte2} onChange={e => setNewQuestion({...newQuestion, enunciado_parte2: e.target.value})} placeholder="Continuação da pergunta, se necessário..." />
            </div>
            
            <div style={{ padding: '24px', backgroundColor: 'var(--surface-2)', borderRadius: '8px', marginBottom: '24px' }}>
              <h4 style={{ marginBottom: '16px' }}>Alternativas e Feedbacks Individuais</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                Para cada alternativa, coloque o texto dela e a explicação (feedback) do porquê ela está correta ou incorreta.
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderLeft: '4px solid var(--border-color)', paddingLeft: '16px' }}>
                  <label className="form-label">A *</label>
                  <input required className="form-control" value={newQuestion.optionA} onChange={e => setNewQuestion({...newQuestion, optionA: e.target.value})} placeholder="Texto da alternativa A" />
                  <textarea className="form-control" rows="2" value={newQuestion.feedbackA} onChange={e => setNewQuestion({...newQuestion, feedbackA: e.target.value})} placeholder="Feedback explicando a alternativa A" />
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderLeft: '4px solid var(--border-color)', paddingLeft: '16px' }}>
                  <label className="form-label">B *</label>
                  <input required className="form-control" value={newQuestion.optionB} onChange={e => setNewQuestion({...newQuestion, optionB: e.target.value})} placeholder="Texto da alternativa B" />
                  <textarea className="form-control" rows="2" value={newQuestion.feedbackB} onChange={e => setNewQuestion({...newQuestion, feedbackB: e.target.value})} placeholder="Feedback explicando a alternativa B" />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderLeft: '4px solid var(--border-color)', paddingLeft: '16px' }}>
                  <label className="form-label">C *</label>
                  <input required className="form-control" value={newQuestion.optionC} onChange={e => setNewQuestion({...newQuestion, optionC: e.target.value})} placeholder="Texto da alternativa C" />
                  <textarea className="form-control" rows="2" value={newQuestion.feedbackC} onChange={e => setNewQuestion({...newQuestion, feedbackC: e.target.value})} placeholder="Feedback explicando a alternativa C" />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderLeft: '4px solid var(--border-color)', paddingLeft: '16px' }}>
                  <label className="form-label">D *</label>
                  <input required className="form-control" value={newQuestion.optionD} onChange={e => setNewQuestion({...newQuestion, optionD: e.target.value})} placeholder="Texto da alternativa D" />
                  <textarea className="form-control" rows="2" value={newQuestion.feedbackD} onChange={e => setNewQuestion({...newQuestion, feedbackD: e.target.value})} placeholder="Feedback explicando a alternativa D" />
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderLeft: '4px solid var(--border-color)', paddingLeft: '16px' }}>
                  <label className="form-label">E (Opcional)</label>
                  <input className="form-control" value={newQuestion.optionE} onChange={e => setNewQuestion({...newQuestion, optionE: e.target.value})} placeholder="Se não preencher, a questão terá apenas 4 alternativas" />
                  {newQuestion.optionE && (
                    <textarea className="form-control" rows="2" value={newQuestion.feedbackE} onChange={e => setNewQuestion({...newQuestion, feedbackE: e.target.value})} placeholder="Feedback explicando a alternativa E" />
                  )}
                </div>
              </div>
              
              <div className="form-group" style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--border-color)' }}>
                <label className="form-label">Qual é a alternativa correta? *</label>
                <select className="form-control" value={newQuestion.correctOption} onChange={e => setNewQuestion({...newQuestion, correctOption: e.target.value})} style={{ maxWidth: '200px' }}>
                  <option value="A">Alternativa A</option>
                  <option value="B">Alternativa B</option>
                  <option value="C">Alternativa C</option>
                  <option value="D">Alternativa D</option>
                  {newQuestion.optionE && <option value="E">Alternativa E</option>}
                </select>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '16px', marginTop: '32px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
              <button type="button" onClick={() => setView('list')} className="btn btn-secondary">Cancelar</button>
              <button type="submit" className="btn btn-highlight" style={{ padding: '0 32px' }}>Salvar Questão</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
