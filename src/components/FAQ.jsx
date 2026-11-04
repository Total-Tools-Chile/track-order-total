import { useId, useState } from "react";
import PropTypes from "prop-types";
import { DownOutlined } from "@ant-design/icons";
import { faqs } from "../config/faqs";

const FAQItem = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <li className={`tt-faq__item${open ? " is-open" : ""}`}>
      <button
        type="button"
        className="tt-faq__question"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{q}</span>
        <DownOutlined className="tt-faq__chevron" />
      </button>
      <div id={id} className="tt-faq__answer" hidden={!open}>
        {a}
      </div>
    </li>
  );
};

FAQItem.propTypes = {
  q: PropTypes.string.isRequired,
  a: PropTypes.string.isRequired
};

const FAQ = () => {
  const [open, setOpen] = useState(true);
  const listId = useId();

  return (
    <section className={`tt-panel tt-faq${open ? " is-open" : ""}`}>
      <header className="tt-panel__head">
        <h2 className="tt-panel__title">Preguntas frecuentes</h2>
        <button
          type="button"
          className="tt-faq__toggle"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={open ? "Ocultar preguntas" : "Mostrar preguntas"}
          onClick={() => setOpen((v) => !v)}
        >
          <DownOutlined className="tt-faq__chevron" />
        </button>
      </header>
      <div className="tt-panel__body" id={listId} hidden={!open}>
        <ul className="tt-faq__list">
          {faqs.map((item) => (
            <FAQItem key={item.q} q={item.q} a={item.a} />
          ))}
        </ul>
      </div>
    </section>
  );
};

export default FAQ;
