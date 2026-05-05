import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Link } from 'react-router-dom';
import { Play, Check, X, ChevronDown, Lock, Search, Heart, LayoutList, CheckCircle2, ArrowRight, BookOpen, BookMarked, FolderOpen, BookText, BarChart, Download, CheckCheck, Menu } from 'lucide-react';
import studentImg from '../assets/student_nobg.png';
import logoUnicerrado from '../assets/logo-unicerrado.svg';
import logoUnirv from '../assets/logo-unirv.png';
import logoPuc from '../assets/logo-puc.svg';
import '../index.css';

const MODO_TESTE = false; // muda pra false quando ativar

const WEBHOOK_N8N = 'https://cash-n8n.mn5cro.easypanel.host/webhook/selvamedunc';

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [activeView, setActiveView] = useState('faculdades');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    whatsapp: '',
    email: '',
    cpf: '',
    faculdade: 'UniCerrado - Centro Universitário de Goiatuba',
    periodo: '1º período'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pixData, setPixData] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const handleInputChange = (e) => {
    let { name, value } = e.target;

    if (name === 'whatsapp') {
      value = value.replace(/\D/g, '');
      if (value.length > 11) value = value.slice(0, 11);

      if (value.length > 7) {
        value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
      } else if (value.length > 2) {
        value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
      }
    } else if (name === 'cpf') {
      value = value.replace(/\D/g, '');
      if (value.length > 11) value = value.slice(0, 11);
      
      if (value.length > 9) {
        value = `${value.slice(0, 3)}.${value.slice(3, 6)}.${value.slice(6, 9)}-${value.slice(9)}`;
      } else if (value.length > 6) {
        value = `${value.slice(0, 3)}.${value.slice(3, 6)}.${value.slice(6)}`;
      } else if (value.length > 3) {
        value = `${value.slice(0, 3)}.${value.slice(3)}`;
      }
    }

    setFormData({
      ...formData,
      [name]: value
    });
  };

  const obfuscateEmail = (email) => {
    if (!email) return '';
    const [name, domain] = email.split('@');
    if (!domain) return email;
    if (name.length <= 3) return email;
    return `${name.slice(0, 3)}**********@${domain}`;
  };

  const obfuscatePhone = (phone) => {
    if (!phone) return '';
    return phone.replace(/(\(\d{2}\))\s\d{5}-(\d{4})/, '$1 *****-$2');
  };

  const obfuscateCPF = (cpf) => {
    if (!cpf) return '';
    return cpf.replace(/(\d{3})\.\d{3}\.\d{2}(\d)-(\d{2})/, '$1.******$2-$3');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (MODO_TESTE) {
        alert("MODO TESTE ATIVO: Formulário enviado com sucesso para o webhook. Nenhuma cobrança real foi feita.");
      }

      const response = await fetch(WEBHOOK_N8N, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          modo_teste: MODO_TESTE,
          timestamp: new Date().toISOString()
        })
      });

      const data = await response.json();
      
      const pixString = data.qrCode || data.pixCopiaECola || data.pix_code || data.pix || (data.checkout_url ? "QR_CODE_NAO_CONFIGURADO_NO_N8N_AINDA" : null);

      if (pixString) {
        setPixData(pixString);
      } else {
        if (!MODO_TESTE) {
          alert("Erro ao processar. Redirecionamento não encontrado.");
        } else {
          alert("Nenhum QR Code ou link de checkout retornado pelo Webhook.");
        }
        setIsModalOpen(false);
      }
    } catch (error) {
      console.error("Erro ao enviar:", error);
      alert("Houve um erro ao tentar processar seu pedido. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Navbar Dark */}
      <nav className="navbar navbar-dark">
        <div className="navbar-container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button 
              className="mobile-menu-btn" 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <a href="#" className="navbar-logo-dark">
              <span className="text-white">Selva</span><span className="text-green">Med</span>
            </a>
          </div>
          <div className={`navbar-links-dark ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
            <a href="#" onClick={() => setIsMobileMenuOpen(false)}>Início</a>
            <a href="#faculdades" className="active" onClick={() => setIsMobileMenuOpen(false)}>Faculdades</a>
            <a href="#beneficios" onClick={() => setIsMobileMenuOpen(false)}>Benefícios</a>
            <a href="#faq" onClick={() => setIsMobileMenuOpen(false)}>FAQ</a>
            <Link to="/login" className="btn-pill btn-pill-mobile" style={{ textDecoration: 'none', textAlign: 'center', marginTop: '16px' }}>
              Portal do Aluno
            </Link>
          </div>
          <div className="desktop-only-btn">
            <Link to="/login" className="btn-pill" style={{ textDecoration: 'none' }}>
              Portal do Aluno
            </Link>
          </div>
        </div>
      </nav>

      {/* 1. Hero Dark */}
      <section className="hero-dark">
        <div className="container hero-dark-grid">
          {/* Coluna Esquerda */}
          <div className="hero-dark-content">
            <span className="badge" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#00c27a', borderColor: 'rgba(16, 185, 129, 0.2)', marginBottom: '24px' }}>Plataforma de Estudos</span>

            <h1 className="hero-dark-title" style={{ letterSpacing: '-0.02em', lineHeight: '1.1' }}>
              <span className="text-white">Nunca mais perca tempo com drives bagunçados</span>
            </h1>

            <p className="hero-dark-subtitle" style={{ fontSize: '18px', marginBottom: '40px' }}>
              Pare de desperdiçar tempo e dinheiro com materiais desorganizados e pouco confiáveis. Aqui, você estuda com clareza, direção e método.
            </p>

            <button className="btn-hero-cta" onClick={() => setIsModalOpen(true)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px', color: '#00c27a' }}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
              Garantir meu acesso
            </button>
          </div>

          {/* Coluna Direita: Imagem do Aluno */}
          <div className="hero-image-container" style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <img src={studentImg} alt="Aluno estudando na plataforma SelvaMed" className="hero-student-img" style={{ width: '100%', height: 'auto', display: 'block', transform: 'scale(1.8)' }} />
          </div>
        </div>
      </section>

      {/* 3. Antes vs Com SelvaMed (Cards) */}
      <section id="comparativo" className="section">
        <div className="container">
          <h2 className="text-center" style={{ marginBottom: '40px' }}>A organização que faltava.</h2>
          <div className="grid-2">
            <div className="card" style={{ border: '1px solid var(--border-color)', backgroundColor: 'transparent' }}>
              <h3 style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Drives de veteranos</h3>
              <ul className="module-list">
                <li className="module-item" style={{ backgroundColor: 'transparent', borderColor: 'transparent', padding: '12px 0' }}>
                  <X size={20} color="var(--neutral)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span className="module-title" style={{ color: 'var(--text-main)', fontWeight: 400 }}>Nenhum drive feito é completo, então você precisa ficar comprando mais de um para que seus estudos fiquem completos.</span>
                </li>
                <li className="module-item" style={{ backgroundColor: 'transparent', borderColor: 'transparent', padding: '12px 0' }}>
                  <X size={20} color="var(--neutral)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span className="module-title" style={{ color: 'var(--text-main)', fontWeight: 400 }}>Resumos rasos e com erros.</span>
                </li>
                <li className="module-item" style={{ backgroundColor: 'transparent', borderColor: 'transparent', padding: '12px 0' }}>
                  <X size={20} color="var(--neutral)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span className="module-title" style={{ color: 'var(--text-main)', fontWeight: 400 }}>Provas antigas em fotos tortas e ruins de enxergar.</span>
                </li>
                <li className="module-item" style={{ backgroundColor: 'transparent', borderColor: 'transparent', padding: '12px 0' }}>
                  <X size={20} color="var(--neutral)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span className="module-title" style={{ color: 'var(--text-main)', fontWeight: 400 }}>Você não tem nenhuma noção de como será a prova, porque nenhum drive analisa profundamente as estatísticas de provas anteriores.</span>
                </li>
                <li className="module-item" style={{ backgroundColor: 'transparent', borderColor: 'transparent', padding: '12px 0' }}>
                  <X size={20} color="var(--neutral)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span className="module-title" style={{ color: 'var(--text-main)', fontWeight: 400 }}>Cada veterano cobrando caro pelo seu drive que é incompleto.</span>
                </li>
              </ul>
            </div>
            <div className="card" style={{ borderColor: 'var(--primary)', boxShadow: '0 8px 32px rgba(16, 185, 129, 0.05)' }}>
              <h3 style={{ color: 'var(--primary)', marginBottom: '24px' }}>Com o SelvaMed</h3>
              <ul className="module-list">
                <li className="module-item" style={{ border: 'none', backgroundColor: 'transparent', padding: '12px 0' }}>
                  <CheckCircle2 size={20} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span className="module-title" style={{ fontWeight: 500 }}>Um portal. Uma estrutura. Tudo no lugar.</span>
                </li>
                <li className="module-item" style={{ border: 'none', backgroundColor: 'transparent', padding: '12px 0' }}>
                  <CheckCircle2 size={20} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span className="module-title" style={{ fontWeight: 500 }}>Resumos completos, escritos com cuidado e baseados nas referências bibliográficas do professor.</span>
                </li>
                <li className="module-item" style={{ border: 'none', backgroundColor: 'transparent', padding: '12px 0' }}>
                  <CheckCircle2 size={20} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span className="module-title" style={{ fontWeight: 500 }}>Provas escaneadas em formato de pdf, com texto selecionável e com gabarito separado.</span>
                </li>
                <li className="module-item" style={{ border: 'none', backgroundColor: 'transparent', padding: '12px 0' }}>
                  <CheckCircle2 size={20} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span className="module-title" style={{ fontWeight: 500 }}>Listas de questões focadas no que é mais cobrado diante de X assunto, baseadas em provas passadas.</span>
                </li>
                <li className="module-item" style={{ border: 'none', backgroundColor: 'transparent', padding: '12px 0' }}>
                  <CheckCircle2 size={20} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span className="module-title" style={{ fontWeight: 500 }}>Pagamento único e acessível. Você não precisa ficar comprando drives de várias pessoas diferentes para ter o material completo.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Dentro do portal (Faculdades e Materias) */}
      <section id="faculdades" className="section" style={{ backgroundColor: 'var(--surface-2)' }}>
        <div className="container">
          <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            {activeView === 'faculdades' && (
              <>
                <h2 className="text-center" style={{ marginBottom: '16px' }}>Faculdades disponíveis</h2>
                <p className="text-center" style={{ marginBottom: '40px' }}>Selecione a sua instituição para ver os períodos e disciplinas.</p>

                <div className="grid-3">
                  <div
                    className="card"
                    style={{ textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', border: '2px solid transparent', padding: '40px' }}
                    onClick={() => setActiveView('periodos')}
                    onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                    onMouseOut={(e) => e.currentTarget.style.borderColor = 'transparent'}
                  >
                    <img src={logoUnicerrado} alt="UniCerrado" style={{ height: '80px', margin: '0 auto 24px', display: 'block', objectFit: 'contain' }} />
                    <h3 style={{ marginBottom: '8px' }}>UniCerrado - Centro Universitário de Goiatuba</h3>

                    <p style={{ marginTop: '24px', color: 'var(--primary)', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: 0 }}>
                      Ver períodos <ArrowRight size={16} />
                    </p>
                  </div>

                  <div
                    className="card"
                    style={{ textAlign: 'center', opacity: 0.7, cursor: 'not-allowed', border: '2px solid transparent', padding: '40px', backgroundColor: 'var(--surface-1)' }}
                  >
                    <img src={logoUnirv} alt="UniRV" style={{ height: '80px', margin: '0 auto 24px', display: 'block', objectFit: 'contain', filter: 'grayscale(100%)' }} />
                    <h3 style={{ marginBottom: '16px' }}>UniRV - Universidade de Rio Verde</h3>
                    <span className="badge" style={{ backgroundColor: 'transparent', borderColor: 'var(--border-color)', color: 'var(--neutral)', marginBottom: 0 }}>Em Breve</span>
                  </div>

                  <div
                    className="card"
                    style={{ textAlign: 'center', opacity: 0.7, cursor: 'not-allowed', border: '2px solid transparent', padding: '40px', backgroundColor: 'var(--surface-1)' }}
                  >
                    <img src={logoPuc} alt="PUC Goiás" style={{ height: '80px', margin: '0 auto 24px', display: 'block', objectFit: 'contain', filter: 'grayscale(100%)' }} />
                    <h3 style={{ marginBottom: '16px' }}>PUC Goiás - Pontifícia Universidade Católica</h3>
                    <span className="badge" style={{ backgroundColor: 'transparent', borderColor: 'var(--border-color)', color: 'var(--neutral)', marginBottom: 0 }}>Em Breve</span>
                  </div>
                </div>
              </>
            )}

            {activeView === 'periodos' && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                  <button className="btn btn-secondary" style={{ padding: '0 16px', height: '40px' }} onClick={() => setActiveView('faculdades')}>
                    Voltar
                  </button>
                  <h2 style={{ margin: 0, fontSize: '24px' }}>Selecione o Período</h2>
                </div>

                <div className="grid-3">
                  <div
                    className="card"
                    style={{ textAlign: 'center', cursor: 'pointer', border: '1px solid var(--primary)' }}
                    onClick={() => setActiveView('disciplinas')}
                  >
                    <h3 style={{ marginBottom: '8px', color: 'var(--primary)' }}>1º Período</h3>
                    <p style={{ marginBottom: 0 }}>Ver disciplinas</p>
                  </div>

                  {[2, 3, 4, 5, 6, 7, 8].map(periodo => (
                    <div key={periodo} className="card" style={{ textAlign: 'center', opacity: 0.6, cursor: 'not-allowed', backgroundColor: 'var(--surface-1)' }}>
                      <h3 style={{ marginBottom: '8px' }}>{periodo}º Período</h3>
                      <span className="badge" style={{ marginBottom: 0, backgroundColor: 'transparent', borderColor: 'var(--border-color)', color: 'var(--neutral)' }}>Em Breve</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeView === 'disciplinas' && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                  <button className="btn btn-secondary" style={{ padding: '0 16px', height: '40px' }} onClick={() => setActiveView('periodos')}>
                    Voltar
                  </button>
                  <h2 style={{ margin: 0, fontSize: '24px' }}>Disciplinas do 1º Período (UniCerrado)</h2>
                </div>
                <p style={{ marginBottom: '32px' }}>Tudo estruturado disciplina por disciplina. Chega de pastas com nomes confusos.</p>

                <ul className="module-list">
                  {[
                    "Anatomia I", "Bioética & Biofísica", "Biologia Molecular (Biomol)",
                    "Casos Clínicos", "Embriologia", "Fisiologia I",
                    "Genética Geral", "Habilidades Médicas", "Misco I"
                  ].map((materia, idx) => (
                    <li className="module-item" key={idx}>
                      <div className="module-icon">
                        <BookMarked size={18} />
                      </div>
                      <div className="module-info">
                        <span className="module-title">{materia}</span>
                        <span style={{ fontSize: '13px', color: 'var(--neutral)' }}>Módulo • 1º Período</span>
                      </div>
                      <button className="btn btn-secondary" style={{ height: '36px', padding: '0 16px', fontSize: '13px' }} onClick={() => setIsModalOpen(true)}>Acessar</button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 5. O que você recebe (Educational Cards) */}
      <section id="beneficios" className="section">
        <div className="container">
          <h2 className="text-center" style={{ marginBottom: '40px' }}>O que você vai encontrar</h2>
          <div className="grid-3">
            <div className="card">
              <div className="card-icon-container">
                <BookOpen size={24} />
              </div>
              <h3 className="card-title">Resumos completos</h3>
              <p>Materiais das aulas diretos ao ponto e fáceis de ler para o seu estudo diário.</p>
            </div>
            <div className="card">
              <div className="card-icon-container">
                <LayoutList size={24} />
              </div>
              <h3 className="card-title">Provas anteriores</h3>
              <p>Escaneadas com gabarito separado. Prontas para testar os seus conhecimentos.</p>
            </div>
            <div className="card">
              <div className="card-icon-container">
                <FolderOpen size={24} />
              </div>
              <h3 className="card-title">Listas e análises</h3>
              <p>Questões inspiradas no estilo da disciplina e padrões que mais caem nas provas.</p>
            </div>
            <div className="card">
              <div className="card-icon-container">
                <BookText size={24} />
              </div>
              <h3 className="card-title">Livros em PDF</h3>
              <p>Livros utilizados em referências bibliográficas do professor em PDF para download.</p>
            </div>
            <div className="card">
              <div className="card-icon-container">
                <BarChart size={24} />
              </div>
              <h3 className="card-title">Análise de professores</h3>
              <p>Análise profunda sobre o estilo de cobrança de cada professor e a forma como fazem suas provas.</p>
            </div>
            <div className="card">
              <div className="card-icon-container">
                <CheckCircle2 size={24} />
              </div>
              <h3 className="card-title">Sempre atualizado</h3>
              <p>Atualizações constantes sempre que algo mudar nas exigências da faculdade.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Como funciona */}
      <section className="section" style={{ backgroundColor: 'var(--surface-2)' }}>
        <div className="container">
          <h2 className="text-center" style={{ marginBottom: '40px' }}>Como funciona</h2>
          <div className="grid-2">
            <div className="card" style={{ border: 'none' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff', backgroundColor: 'var(--primary)', width: '28px', height: '28px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>1</div>
              <h3 className="card-title">Preencha seus dados</h3>
              <p>Informe dados básicos no nosso formulário seguro para cadastro.</p>
            </div>
            <div className="card" style={{ border: 'none' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff', backgroundColor: 'var(--primary)', width: '28px', height: '28px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>2</div>
              <h3 className="card-title">Faça o Pix</h3>
              <p>Investimento de acesso vitalício por apenas R$ 29,90.</p>
            </div>
            <div className="card" style={{ border: 'none' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff', backgroundColor: 'var(--primary)', width: '28px', height: '28px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>3</div>
              <h3 className="card-title">Receba no WhatsApp</h3>
              <p>Em até 30 minutos, seu link de login chega de forma automática.</p>
            </div>
            <div className="card" style={{ border: 'none' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff', backgroundColor: 'var(--primary)', width: '28px', height: '28px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>4</div>
              <h3 className="card-title">Comece a estudar</h3>
              <p>Acesse o portal e foque no que realmente vai te ajudar a passar.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Investimento */}
      <section className="section">
        <div className="container">
          <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', padding: '40px', backgroundColor: 'var(--surface-1)', border: '1px solid var(--primary)', borderRadius: '16px', boxShadow: '0 12px 40px rgba(16, 185, 129, 0.1)' }}>
            <h2>Acesso vitalício por R$ 29,90.</h2>
            <ul style={{ listStyle: 'none', margin: '32px 0', padding: '0', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'center', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
                <CheckCircle2 size={20} color="var(--primary)" style={{ flexShrink: 0 }} /> <span style={{ fontSize: '15px' }}>Pagamento único, sem mensalidade oculta</span>
              </li>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'center', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
                <CheckCircle2 size={20} color="var(--primary)" style={{ flexShrink: 0 }} /> <span style={{ fontSize: '15px' }}>Atualizações garantidas para o semestre</span>
              </li>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <CheckCircle2 size={20} color="var(--primary)" style={{ flexShrink: 0 }} /> <span style={{ fontSize: '15px' }}>Acesso individual e intransferível</span>
              </li>
            </ul>
            <button className="btn btn-full btn-highlight" onClick={() => setIsModalOpen(true)}>
              Garantir meu acesso agora <ArrowRight size={18} style={{ marginLeft: '8px' }} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '20px', fontSize: '13px', color: 'var(--neutral)' }}>
              <Lock size={14} /> Pix processado de forma 100% segura
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section id="faq" className="section" style={{ backgroundColor: 'var(--surface-2)' }}>
        <div className="container">
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 className="text-center" style={{ marginBottom: '40px' }}>Perguntas Frequentes</h2>

            {[
              {
                q: "Como recebo meu login depois do Pix?",
                a: "Em até 30 minutos após a confirmação do pagamento, você receberá seus dados de acesso automaticamente no seu WhatsApp."
              },
              {
                q: "Posso compartilhar meu acesso com colegas?",
                a: "Não. O acesso é individual com rastreamento por IP e dispositivo. O compartilhamento não autorizado de nossos conteúdos é facilmente identificado por nós, constitui violação dos termos de uso e poderá resultar em medidas legais cabíveis."
              },
              {
                q: "Por quanto tempo tenho acesso?",
                a: "O acesso é vitalício para o material deste período. Você paga uma única vez e pode usar pelo tempo que quiser."
              },
              {
                q: "As atualizações estão incluídas?",
                a: "Sim! Todas as atualizações e correções feitas nos materiais do primeiro período são incluídas sem nenhum custo adicional."
              },
              {
                q: "Em quais períodos a SelvaMed já está atuando?",
                a: "Apenas no primeiro período ainda. Se você for de outro período, aguarde que em breve teremos produtos dedicados a outros períodos."
              }
            ].map((faq, index) => (
              <div key={index} className={`faq-item ${openFaq === index ? 'active' : ''}`}>
                <button className="faq-question" onClick={() => toggleFaq(index)}>
                  {faq.q}
                  <ChevronDown className="faq-icon" size={20} />
                </button>
                <div className="faq-answer">
                  <p style={{ margin: 0 }}>{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Footer */}
      <footer>
        <div className="container">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', fontFamily: 'var(--font-display)' }}>SelvaMed</span>
            <p style={{ margin: 0 }}>Plataforma educacional que ajuda alunos de medicina a estudar de forma direcionada e simplificada.</p>
            <div style={{ display: 'flex', gap: '24px', marginTop: '16px' }}>
              <a href="#">Termos de Uso</a>
              <a href="#">Privacidade</a>
              <a href="#">Contato</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Modal Checkout */}
      <div className={`modal-overlay ${isModalOpen ? 'open' : ''}`}>
        <div className="modal-content" style={{ maxWidth: pixData ? '900px' : '480px', transition: 'max-width 0.3s ease', padding: pixData ? '0' : '40px' }}>
          <button className="modal-close" onClick={() => { setIsModalOpen(false); setPixData(null); }} style={{ top: pixData ? '24px' : '24px', right: pixData ? '24px' : '24px', zIndex: 10 }}><X size={20} /></button>
          
          {isSubmitting ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <div className="spinner" style={{ margin: '0 auto 24px', width: '48px', height: '48px', border: '4px solid rgba(16, 185, 129, 0.2)', borderTop: '4px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
              <h2 style={{ fontSize: '24px', marginBottom: '8px', color: 'var(--primary)' }}>Gerando pagamento...</h2>
              <p style={{ color: 'var(--neutral)' }}>Aguarde enquanto preparamos o seu acesso de forma segura.</p>
              <style>{`
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
              `}</style>
            </div>
          ) : pixData ? (
            <div className="checkout-split" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: '500px' }}>
              {/* Coluna Esquerda: Dados do Pedido */}
              <div style={{ backgroundColor: 'var(--surface-2)', padding: '40px', borderTopLeftRadius: '24px', borderBottomLeftRadius: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Dados do pedido</span>
                  <ChevronDown size={16} color="var(--neutral)" />
                </div>

                <div style={{ marginBottom: '32px' }}>
                  <h4 style={{ fontSize: '14px', color: 'var(--neutral)', marginBottom: '16px', fontWeight: 500 }}>Dados do cliente</h4>
                  
                  <div style={{ marginBottom: '16px' }}>
                    <span style={{ display: 'block', fontSize: '11px', color: 'var(--neutral)', marginBottom: '4px' }}>Nome do cliente</span>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-main)' }}>{formData.name.toUpperCase()}</span>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <span style={{ display: 'block', fontSize: '11px', color: 'var(--neutral)', marginBottom: '4px' }}>Email do cliente</span>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-main)' }}>{obfuscateEmail(formData.email)}</span>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <span style={{ display: 'block', fontSize: '11px', color: 'var(--neutral)', marginBottom: '4px' }}>Documento do cliente</span>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-main)' }}>{obfuscateCPF(formData.cpf)}</span>
                  </div>

                  <div>
                    <span style={{ display: 'block', fontSize: '11px', color: 'var(--neutral)', marginBottom: '4px' }}>Telefone do cliente</span>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-main)' }}>{obfuscatePhone(formData.whatsapp)}</span>
                  </div>
                </div>

                <div style={{ marginBottom: '32px' }}>
                  <h4 style={{ fontSize: '14px', color: 'var(--neutral)', marginBottom: '12px', fontWeight: 500 }}>Dados do pedido</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', backgroundColor: 'var(--surface-1)', padding: '16px', borderRadius: '8px' }}>
                    <div>
                      <span style={{ display: 'block', fontSize: '11px', color: 'var(--neutral)', marginBottom: '4px' }}>Total</span>
                      <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-main)' }}>R$ 29,90</span>
                    </div>
                    <div style={{ color: '#f59e0b', fontSize: '18px' }}>⏳</div>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '14px', color: 'var(--neutral)', marginBottom: '12px', fontWeight: 500 }}>Itens do pedido</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', backgroundColor: 'var(--surface-1)', padding: '16px', borderRadius: '8px' }}>
                    <div>
                      <span style={{ display: 'block', fontSize: '11px', color: 'var(--neutral)', marginBottom: '4px' }}>Produto</span>
                      <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-main)' }}>SelvaMed - Medicina UniC...</span>
                    </div>
                    <div>
                      <span style={{ display: 'block', fontSize: '11px', color: 'var(--neutral)', textAlign: 'right', marginBottom: '4px' }}>Preço</span>
                      <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-main)' }}>R$ 29,90</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Coluna Direita: PIX */}
              <div style={{ padding: '40px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '32px' }}>
                  <div style={{ backgroundColor: 'var(--surface-2)', padding: '6px 12px', borderRadius: '16px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    🇧🇷
                    <ChevronDown size={14} color="var(--neutral)" />
                  </div>
                </div>
                
                <h3 style={{ marginBottom: '24px', fontSize: '20px', color: 'var(--text-main)' }}>Pagamento via PIX</h3>
                
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
                  <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', display: 'inline-block' }}>
                    <QRCodeSVG value={pixData} size={200} />
                  </div>
                </div>

                <button 
                  className="btn btn-full" 
                  style={{ backgroundColor: 'var(--primary)', color: '#fff', marginBottom: '32px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                  onClick={() => { navigator.clipboard.writeText(pixData); alert("Código copiado!"); }}
                >
                  <BookMarked size={16} /> Copiar código QR
                </button>

                <ol style={{ fontSize: '13px', color: 'var(--neutral)', paddingLeft: '16px', marginBottom: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <li>Abra o aplicativo do seu banco e realize o pagamento utilizando as informações copiadas.</li>
                  <li>Após realizar o pagamento, seu pedido será liberado em instantes!</li>
                </ol>

                <div style={{ marginTop: '40px', borderBottom: '2px solid rgba(16, 185, 129, 0.2)', position: 'relative', paddingBottom: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#f59e0b', fontWeight: 500 }}>Pagamento pendente</span>
                  <span style={{ color: 'var(--neutral)' }}>Verificando novamente em 5s</span>
                  
                  {/* Barra de Progresso */}
                  <div style={{ position: 'absolute', bottom: '-2px', left: 0, height: '2px', backgroundColor: 'var(--primary)', animation: 'progress 5s linear infinite' }}></div>
                </div>
                <style>{`
                  @keyframes progress {
                    0% { width: 0%; }
                    100% { width: 100%; }
                  }
                  @media (max-width: 768px) {
                    .checkout-split {
                      grid-template-columns: 1fr !important;
                    }
                    .modal-content {
                      border-radius: 16px !important;
                    }
                    .checkout-split > div:first-child {
                      border-bottom-left-radius: 0 !important;
                      border-top-right-radius: 16px !important;
                      border-top-left-radius: 16px !important;
                    }
                  }
                `}</style>
              </div>
            </div>
          ) : (
            <>
              <h2 style={{ marginBottom: '4px', fontSize: '24px' }}>Finalizar acesso</h2>
              <p style={{ color: 'var(--neutral)', marginBottom: '32px' }}>Acesso único: R$ 29,90</p>

              <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="name">Nome completo</label>
              <input
                type="text"
                id="name"
                name="name"
                className="form-control"
                required
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Seu nome igual na faculdade"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="whatsapp">WhatsApp</label>
              <input
                type="tel"
                id="whatsapp"
                name="whatsapp"
                className="form-control"
                required
                value={formData.whatsapp}
                onChange={handleInputChange}
                placeholder="(00) 00000-0000"
                maxLength="15"
              />
              <p style={{ fontSize: '12px', marginTop: '6px', marginBottom: 0, color: 'var(--neutral)' }}>É por aqui que enviaremos o seu login.</p>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email">E-mail</label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-control"
                required
                value={formData.email}
                onChange={handleInputChange}
                placeholder="seu@email.com"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="cpf">CPF</label>
              <input
                type="text"
                id="cpf"
                name="cpf"
                className="form-control"
                required
                value={formData.cpf}
                onChange={handleInputChange}
                placeholder="000.000.000-00"
                maxLength="14"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="faculdade">Faculdade</label>
              <select
                id="faculdade"
                name="faculdade"
                className="form-control"
                value={formData.faculdade}
                onChange={handleInputChange}
                required
              >
                <option value="UniCerrado - Centro Universitário de Goiatuba">UniCerrado - Centro Universitário de Goiatuba</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: '32px' }}>
              <label className="form-label" htmlFor="periodo">Período</label>
              <select
                id="periodo"
                name="periodo"
                className="form-control"
                value={formData.periodo}
                onChange={handleInputChange}
                required
              >
                <option value="1º período">1º período</option>
              </select>
            </div>

            <button type="submit" className="btn btn-full btn-highlight" disabled={isSubmitting}>
              {isSubmitting ? 'Processando...' : 'Ir para o pagamento (PIX)'}
            </button>

            {MODO_TESTE && (
              <div style={{ marginTop: '16px', padding: '12px', backgroundColor: 'rgba(245, 155, 35, 0.1)', borderLeft: '4px solid var(--warning)', color: 'var(--text-main)', borderRadius: '4px', fontSize: '13px' }}>
                <strong style={{ color: 'var(--warning)' }}>Modo Teste Ativo:</strong> Nenhuma cobrança será realizada.
              </div>
            )}

            <p style={{ fontSize: '12px', color: 'var(--neutral)', textAlign: 'center', marginTop: '24px', lineHeight: '1.5' }}>
              Ao prosseguir, você concorda que o acesso é individual e intransferível. O compartilhamento não autorizado de nossos conteúdos é facilmente identificado por nós, constitui violação dos termos de uso e poderá resultar em medidas legais cabíveis.
            </p>
          </form>
          </>
          )}
        </div>
      </div>

      {/* Botão flutuante WhatsApp */}
      <a 
        href="https://chat.whatsapp.com/LJ78srxUlOGLlsXZnzTdvU" 
        target="_blank" 
        rel="noopener noreferrer" 
        className="whatsapp-float"
        aria-label="Grupo do WhatsApp"
      >
        <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 00-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
        </svg>
      </a>
    </>
  );
}

export default App;
