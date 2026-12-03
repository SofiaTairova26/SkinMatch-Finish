import { useEffect, useState } from 'react';
import {
  questions, priorities, roleNames, categories, needNames,
  getNeeds, priceNumber, priceText, productFor,
} from './recommendations.js';

function Header() {
  return <header className="header">
    <a className="logo" href="#home" aria-label="SkinMatch — на главную"><span className="logo-mark">✳</span> SkinMatch<span className="logo-dot">.</span></a>
    <nav className="header-nav" aria-label="Основная навигация">
      <a href="#how">Как это работает</a>
      <a href="#quiz" className="nav-cta">Пройти опрос</a>
    </nav>
  </header>;
}

function Hero() {
  return <section id="home" className="hero" aria-labelledby="hero-title">
    <img className="hero-photo" src="/images/skincare-portrait.jpg" alt="" aria-hidden="true" />
    <img className="hero-objects" src="/images/floating-cosmetics.png" alt="" aria-hidden="true" />
    <div className="hero-content">
      <div className="eyebrow"><span className="eyebrow-line" />Уход, который понимает вас</div>
      <h1 id="hero-title">Ваша кожа.<br /><em>Ваш SkinMatch.</em></h1>
      <p className="hero-lead">Ответьте на 10 коротких вопросов и найдите уход, который подходит именно вам — в комфортной ценовой категории.</p>
      <div className="hero-actions">
        <a className="button button-primary" href="#quiz">Подобрать уход</a>
        <span className="hero-time"><span className="clock-icon" aria-hidden="true">◷</span> 10 вопросов · около 3 минут</span>
      </div>
      <div className="hero-footnote">Три набора ухода · без регистрации</div>
    </div>
  </section>;
}

function HowItWorks() {
  return <section id="how" className="how section" aria-labelledby="how-title">
    <div className="section-heading"><div><span className="section-kicker">Просто и понятно</span><h2 id="how-title">Уход, в котором всё на своём месте</h2></div></div>
    <div className="steps">
      <div className="step"><span className="step-icon">01</span><h3>Расскажите о коже</h3><p>Ответьте на 10 коротких вопросов о типе кожи, ощущениях и целях ухода.</p></div>
      <div className="step"><span className="step-icon">02</span><h3>Получите подбор</h3><p>Правила подбора сопоставят ответы с очищением, сывороткой, кремами и дневной защитой.</p></div>
      <div className="step"><span className="step-icon">03</span><h3>Выберите свой бюджет</h3><p>Сравните три набора по пять средств с примерными ценами и ссылками на покупку.</p></div>
    </div>
  </section>;
}

function ProductCard({ product, role }) {
  const [expanded, setExpanded] = useState(false);
  if (!product) return null;
  let url = '';
  try {
    const parsed = new URL(product.url);
    if (['https:', 'http:'].includes(parsed.protocol)) url = parsed.href;
  } catch { /* Source workbook has no usable URL for this item. */ }
  return <article className="product">
    <div className="product-role">{roleNames[role]}</div>
    <div>
      <h5 className="product-name">{product.name}</h5>
      <p className={`product-description${expanded ? ' expanded' : ''}`}>{product.description}</p>
      <button type="button" className="read-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? 'Свернуть' : 'Подробнее'}</button>
    </div>
    <div className="product-aside"><div className="product-price">{priceText(product.price)}</div>{url && <a className="buy-link" href={url} target="_blank" rel="noopener noreferrer">Посмотреть в магазине</a>}</div>
  </article>;
}

function Quiz({ catalog, catalogError }) {
  const [stage, setStage] = useState('welcome');
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(Array(questions.length).fill(null));
  const [categoryKey, setCategoryKey] = useState('budget');

  useEffect(() => {
    if (stage === 'result') document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [stage]);

  function answer(value) {
    setAnswers(previous => previous.map((item, index) => index === step ? value : item));
  }
  function continueQuiz() {
    if (answers[step] === null) return;
    if (step === questions.length - 1) setStage('result');
    else setStep(step + 1);
  }
  function restart() {
    setAnswers(Array(questions.length).fill(null));
    setStep(0);
    setCategoryKey('budget');
    setStage('welcome');
    document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (stage === 'welcome') return <div className="quiz-card" aria-live="polite">
    <div className="welcome"><div className="welcome-symbol" aria-hidden="true">✳</div><h3>Начнём с вашей кожи</h3><p>Десять ответов помогут составить три набора ухода. В конце вы увидите каждое средство, его описание и ориентировочную цену.</p><button type="button" className="button button-primary" onClick={() => setStage('question')}>Начать опрос</button></div>
  </div>;

  if (stage === 'question') {
    const current = questions[step];
    return <div className="quiz-card" aria-live="polite">
      <div className="quiz-top"><span>Вопрос {step + 1} из {questions.length}</span><span>{Math.round(step / questions.length * 100)}% пройдено</span></div>
      <div className="progress" aria-label="Прогресс опроса"><div className="progress-fill" style={{ width: `${step / questions.length * 100}%` }} /></div>
      <h3 className="quiz-question" id="question-title">{current.title}</h3>
      <div className="answer-grid" role="group" aria-labelledby="question-title">
        {current.options.map(option => <button type="button" key={option} className={`answer${answers[step] === option ? ' selected' : ''}`} aria-pressed={answers[step] === option} onClick={() => answer(option)}><span>{option}</span><span className="answer-check" aria-hidden="true">✓</span></button>)}
      </div>
      <div className="quiz-actions"><button type="button" className="back-button" disabled={step === 0} onClick={() => setStep(step - 1)}>Назад</button><button type="button" className="button button-primary next-button" disabled={answers[step] === null} onClick={continueQuiz}>{step === questions.length - 1 ? 'Показать результат' : 'Продолжить'}</button></div>
    </div>;
  }

  if (catalogError || !catalog) return <div className="quiz-card"><div className="welcome"><h3>Каталог пока недоступен</h3><p>Обновите страницу и попробуйте пройти опрос ещё раз.</p><button type="button" className="button button-secondary" onClick={restart}>Начать заново</button></div></div>;

  const needs = getNeeds(answers);
  const category = categories.find(item => item.key === categoryKey);
  const products = Object.keys(priorities).map(role => ({ role, product: productFor(catalog, needs, role, category.key) }));
  const antiage = needs.has('anti-age') ? catalog['anti-age'][category.key] : null;
  const sum = [...products.map(item => item.product), antiage].filter(Boolean).reduce((total, item) => total + priceNumber(item.price), 0);

  return <div className="quiz-card" aria-live="polite">
    <div className="result-head"><span className="section-kicker">Ваш результат</span><h3>Уход, собранный для вас</h3><p>На основе ответов мы выделили ваши основные задачи и подобрали средства для каждого шага ухода.</p><div className="need-tags">{[...needs].map(need => <span className="need-tag" key={need}>{needNames[need]}</span>)}</div></div>
    <div className="result-nav" role="tablist" aria-label="Ценовая категория">{categories.map(item => <button type="button" role="tab" key={item.key} className={`result-tab${item.key === category.key ? ' active' : ''}`} aria-selected={item.key === category.key} onClick={() => setCategoryKey(item.key)}>{item.label}<small>{item.key === 'budget' ? 'Бюджет' : item.key === 'medium' ? 'Средний сегмент' : 'Премиум'}</small></button>)}</div>
    <div role="tabpanel"><div className="result-section-head"><h4>{category.label}</h4><span>Общая стоимость набора: ≈ {Math.round(sum).toLocaleString('ru-RU')} ₽</span></div><div className="product-list">{products.map(({ role, product }) => <ProductCard key={`${category.key}-${role}`} product={product} role={role} />)}{antiage && <ProductCard key={`${category.key}-anti-age`} product={antiage} role="anti-age" />}</div>{antiage && <p className="antiage-note">Anti-age средство добавлено по вашему запросу. Вводите новые активные средства постепенно и следуйте инструкции производителя.</p>}<p className="source-note">Перед покупкой средства из шага SPF проверьте уровень солнцезащиты в карточке магазина: в исходной таблице есть позиции без указания SPF.</p></div>
    <div className="result-actions"><button type="button" className="button button-secondary" onClick={restart}>Пройти опрос заново</button></div>
  </div>;
}

function Footer() {
  return <footer className="footer"><div className="footer-brand">✳ SkinMatch.</div><p>Подбор носит информационный характер. При выраженных проблемах кожи обратитесь к дерматологу.</p><span>Цены ориентировочные и могут меняться в магазинах.</span></footer>;
}

export default function App() {
  const [catalog, setCatalog] = useState(null);
  const [catalogError, setCatalogError] = useState(false);
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}catalog.json`)
      .then(response => { if (!response.ok) throw new Error('Catalog unavailable'); return response.json(); })
      .then(setCatalog)
      .catch(() => setCatalogError(true));
  }, []);
  return <div className="shell"><Header /><main><Hero /><HowItWorks /><section id="quiz" className="quiz-section section" aria-labelledby="quiz-section-title"><div className="quiz-intro"><span className="section-kicker">Персональный подбор</span><h2 id="quiz-section-title">Найдём вашу формулу ухода</h2><p>Выбирайте ответ, который ближе всего описывает вашу кожу сейчас.</p></div><Quiz catalog={catalog} catalogError={catalogError} /></section></main><Footer /></div>;
}
