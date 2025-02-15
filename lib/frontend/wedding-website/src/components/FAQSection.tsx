import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import "./FAQSection.css";

interface FAQItem {
    question: string;
    answer: string;
}

const faqs: FAQItem[] = [
    {
        question: "What time should I arrive?",
        answer: "The ceremony will start at 11am sharp. We request that you arrive and take your seats 30 minutes early - at 10:30am."
    },
    {
        question: "What's the dress code?",
        answer: "Pajamas"
    },
    {
        question: "Is there parking available?",
        answer: "Yes, there is ample free parking available at the venue. Follow the signs when you arrive."
    },
    {
        question: "Can I bring a plus one?",
        answer: "Please refer to your invitation for details about guest attendance. If you're unsure, you can check using the RSVP form below."
    },
    {
        question: "Are children welcome?",
        answer: "Due to venue restrictions, we can only accommodate children listed on the invitation. Please contact us if you have any questions."
    },
    {
        question: "Will the ceremony be outdoors?",
        answer: "The ceremony will be held indoors, so weather won't be a concern. The venue is fully air-conditioned."
    }
];

function FAQSection() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <motion.section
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
                            className={`faq-question ${openIndex === index ? 'active' : ''}`}
                            onClick={() => setOpenIndex(openIndex === index ? null : index)}
                        >
                            {faq.question}
                            <span className="faq-icon">{openIndex === index ? '−' : '+'}</span>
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
                                    <p>{faq.answer}</p>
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