// Content Script
// Responsible for interacting with the DOM of the target page (LinkedIn)

import type { ContextBundle, LinkedInProfile } from '../contracts/contextBundle';

console.log('[Outreach Agent] Content script loaded');

// Helper to clean text
const cleanText = (text: string | null | undefined): string => {
    return text ? text.replace(/\s+/g, ' ').trim() : '';
};

// Selectors helper - centralized place to update locators
const Selectors = {
    name: ['.text-heading-xlarge', 'h1'],
    headline: ['.text-body-medium'],
    location: ['.text-body-small.inline.t-black--light.break-words'],
    aboutSection: '#about',
    experienceSection: '#experience',
    educationSection: '#education',
    activitySection: '#content_collections',
};

// Helper for generic selector text extraction
const getElementText = (selectors: string[], root: Element | Document = document): string => {
    for (const selector of selectors) {
        const el = root.querySelector(selector);
        if (el && el.textContent) return cleanText(el.textContent);
    }
    return '';
};

// --- Extractors ---

const extractAbout = (): string => {
    try {
        const aboutSection = document.getElementById('about');
        if (!aboutSection) return '';
        const container = aboutSection.closest('.artdeco-card');
        if (!container) return '';
        const text = cleanText(container.textContent);
        return text.replace(/^About/, '').trim();
    } catch (e) {
        return '';
    }
};

const extractExperience = (): any[] => { // simplified any for internal scrape, cast later
    const experiences: any[] = [];
    try {
        const expSection = document.getElementById('experience');
        if (!expSection) return experiences;
        const container = expSection.closest('.artdeco-card');
        if (!container) return experiences;

        const items = container.querySelectorAll('li.artdeco-list__item');
        items.forEach(item => {
            const fullText = cleanText(item.textContent);
            experiences.push({
                title: 'See description',
                company: 'See description',
                dateRange: '',
                description: fullText
            });
        });
    } catch (e) { }
    return experiences;
};

const extractEducation = (): any[] => {
    const education: any[] = [];
    try {
        const section = document.getElementById('education');
        if (!section) return education;
        const container = section.closest('.artdeco-card');
        if (!container) return education;

        const items = container.querySelectorAll('li.artdeco-list__item');
        items.forEach(item => {
            education.push({
                school: 'See description',
                degree: cleanText(item.textContent)
            });
        });
    } catch (e) { }
    return education;
};

const extractActivity = (): any[] => {
    const activity: any[] = [];
    try {
        const headers = Array.from(document.querySelectorAll('h2 span[aria-hidden="true"]'));
        const activityHeader = headers.find(h => h.textContent?.includes('Activity'));

        if (activityHeader) {
            const container = activityHeader.closest('.artdeco-card');
            if (container) {
                const posts = container.querySelectorAll('li.artdeco-list__item, .artdeco-carousel__item');
                posts.forEach(post => {
                    activity.push({ text: cleanText(post.textContent) });
                });
                if (posts.length === 0) {
                    activity.push({ text: cleanText(container.textContent) });
                }
            }
        }
    } catch (e) { }
    return activity;
};

const getProfileData = (): LinkedInProfile => {
    // 1. Basic Info
    const name = getElementText(Selectors.name);
    const headline = getElementText(Selectors.headline);
    const location = getElementText(Selectors.location);

    // 2. Sections
    const about = extractAbout();
    const experience = extractExperience();
    const education = extractEducation();
    const recentActivity = extractActivity();

    return {
        name: name || 'Unknown User',
        headline,
        location,
        about,
        experience,
        education,
        recentActivity,
        rawText: document.body.innerText.substring(0, 5000)
    };
};

const wrapInBundle = (profile: LinkedInProfile): ContextBundle => {
    return {
        title: `${profile.name} | LinkedIn`,
        metadata: {
            sourceUrl: window.location.href,
            collectedAt: new Date().toISOString(),
            version: '1.0.0',
            sizeBytes: JSON.stringify(profile).length,
            provenance: 'linkedin-extension'
        },
        content: {
            kind: 'linkedin-profile',
            data: profile
        }
    };
};

// Listen for messages from Popup or Background
chrome.runtime.onMessage.addListener((message: any, _sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => {
    if (message.type === 'EXTRACT_PROFILE') {
        console.log('[Outreach Agent] Extracting profile data...');
        const profile = getProfileData();
        const bundle = wrapInBundle(profile);
        console.log('[Outreach Agent] Extracted Bundle:', bundle);
        sendResponse(bundle);
    }
    return true;
});
