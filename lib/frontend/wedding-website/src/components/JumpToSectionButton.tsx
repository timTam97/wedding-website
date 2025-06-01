import React, { useState, useEffect } from 'react';
import './JumpToSectionButton.css'; // We'll create this next

interface Section {
  id: string;
  label: string;
}

const sections: Section[] = [
  { id: 'hero', label: 'Home' },
  { id: 'special-day', label: 'Our Day' },
  { id: 'map', label: 'Venue' },
  { id: 'faq', label: 'FAQ' },
  { id: 'rsvp', label: 'RSVP' },
];

const JumpToSectionButton: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showSections, setShowSections] = useState(false);

  const SCROLL_THRESHOLD = 100; // Pixels

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > SCROLL_THRESHOLD) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
        setShowSections(false); // Also hide sections if button is hidden
      }
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const sectionElement = document.getElementById(sectionId);
    if (sectionElement) {
      sectionElement.scrollIntoView({ behavior: 'smooth' });
    }
    setShowSections(false); // Hide sections after click
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="jump-to-section-container">
      <button
        className="jump-to-main-button"
        onClick={() => setShowSections(!showSections)}
        aria-expanded={showSections}
        aria-controls="section-links"
      >
        Navigate
      </button>
      {showSections && (
        <ul id="section-links" className="section-links-list">
          {sections.map((section) => (
            <li key={section.id}>
              <button onClick={() => scrollToSection(section.id)}>
                {section.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default JumpToSectionButton;
