import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import "./FAQSection.css";

interface FAQItem {
    question: string;
    answer: string;
}

const faqs: FAQItem[] = [
    {
        question: "What time should I arrive?",
        answer: "The ceremony will start at 3pm. We request that you arrive and take your seats 30 minutes early - at 2:30pm.",
    },
    {
        question: "What's the dress code?",
        answer: "Formal.",
    },
    {
        question: "When do I need to RSVP by?",
        answer: "Please RSVP no later than **August 15, 2025**.",
    },
    {
        question: "Is there parking available?",
        answer: "Yes. There is free parking available at Tatra Receptions - follow the signs when you arrive.",
    },
    {
        question: "Where is the reception?",
        answer: "Both the ceremony and reception are at Tatra Receptions.",
    },
    {
        question: "What are my accommodation options?",
        answer: `There are multiple accommodation options close to the venue. Here's a few options to consider:
            \n\n* **CountryPlace Hotel** - 5 minutes drive
            \n\n* **York on Lilydale** - 10 minutes drive
            \n\n* **Yering Gorge Cottages** - 15 minutes drive
            \n\nAirbnbs are also available in the area.\n\nWe recommend booking early as rooms fill up quickly.`,
    },
    {
        question: "What time does the reception end?",
        answer: "The reception will end at 10:30pm.",
    },
    {
        question: "Do you have a gift registry?",
        answer: `No, we do not. Your presence is a gift already, but if you wish to honour us with a gift, 
                there will be a wishing well available at the reception.`,
    },
    {
        question: "Is the ceremony indoors or outdoors?",
        answer: "The ceremony and reception will be held indoors.",
    },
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
                                    <ReactMarkdown>{faq.answer}</ReactMarkdown>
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
