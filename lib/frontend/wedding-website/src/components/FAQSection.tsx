import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import { FiExternalLink } from "react-icons/fi";
import "./FAQSection.css";
import { faqs } from "./faqData";

interface FAQSectionProps {
    id?: string;
}

const FAQSection: React.FC<FAQSectionProps> = ({ id }) => {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <motion.section
            id={id}
            className="faq-section"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
        >
            <h2>Frequently Asked Questions</h2>
            <div className="faq-container">
                {faqs.map((faq, index) => (
                    <motion.div
                        key={index}
                        className="faq-item"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <button
                            className={`faq-question ${
                                openIndex === index ? "active" : ""
                            }`}
                            onClick={() =>
                                setOpenIndex(openIndex === index ? null : index)
                            }
                        >
                            {faq.question}
                            <span className="faq-icon">
                                {openIndex === index ? "−" : "+"}
                            </span>
                        </button>
                        <AnimatePresence>
                            {openIndex === index && (
                                <motion.div
                                    className="faq-answer"
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0 }}
                                >
                                    <ReactMarkdown
                                        components={{
                                            a: ({
                                                node,
                                                children,
                                                ...props
                                            }) => (
                                                <a
                                                    {...props}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    {children}
                                                    <FiExternalLink
                                                        style={{
                                                            marginLeft: "4px",
                                                            display: "inline",
                                                        }}
                                                    />
                                                </a>
                                            ),
                                        }}
                                    >
                                        {faq.answer}
                                    </ReactMarkdown>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                ))}
            </div>
        </motion.section>
    );
}

export default FAQSection;
