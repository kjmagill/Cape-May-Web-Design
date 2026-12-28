import React, { useState, useCallback } from 'react';
import { SpinnerIcon, ArrowRightIcon, UserIcon, EnvelopeIcon, AnimatedCheckCircleIcon, PhoneIcon, ClipboardDocumentListIcon, ChevronDownIcon, ClipboardIcon, CheckIcon } from './icons';

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxwUfQ1gDlEQSBKLRohNoVfV3zlRVR8m6aECn-WRQyQFKAc20MhLsXiwHzCbMYDP0SK/exec';

type FormState = {
    name: string;
    email: string;
    phone: string;
    service: string;
    message: string;
};

type TouchState = {
    name: boolean;
    email: boolean;
    phone: boolean;
    service: boolean;
    message: boolean;
}

type ErrorState = Partial<FormState>;

type FormStatus = 'idle' | 'submitting' | 'success' | 'error';

const Contact: React.FC = () => {
    const initialFormState: FormState = { name: '', email: '', phone: '', service: '', message: '' };
    const initialTouchState: TouchState = { name: false, email: false, phone: false, service: false, message: false };

    const [formData, setFormData] = useState<FormState>(initialFormState);
    const [errors, setErrors] = useState<ErrorState>({});
    const [touched, setTouched] = useState<TouchState>(initialTouchState);
    const [formStatus, setFormStatus] = useState<FormStatus>('idle');
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText('kj@capemaywebdesign.com');
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy email:', err);
        }
    };

    const validate = useCallback((data: FormState): ErrorState => {
        const newErrors: ErrorState = {};
        if (!data.name.trim()) {
            newErrors.name = 'Name is required.';
        } else if (data.name.trim().length < 2) {
            newErrors.name = 'Name must be at least 2 characters.';
        }
        if (!data.email.trim()) {
            newErrors.email = 'Email is required.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            newErrors.email = 'Please enter a valid email address.';
        }
        if (data.phone.trim() && !/^\s*(?:\+?(\d{1,3}))?[-. (]*(\d{3})[-. )]*(\d{3})[-. ]*(\d{4})(?: *x(\d+))?\s*$/.test(data.phone)) {
            newErrors.phone = 'Please enter a valid phone number.';
        }
        if (!data.service) {
            newErrors.service = 'Please select a service.';
        }
        if (!data.message.trim()) {
            newErrors.message = 'Message is required.';
        } else if (data.message.trim().length < 10) {
            newErrors.message = 'Message must be at least 10 characters.';
        }
        return newErrors;
    }, []);
    
    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = event.target;
        const newFormData = { ...formData, [name]: value };
        setFormData(newFormData);

        if (touched[name as keyof TouchState]) {
            const validationErrors = validate(newFormData);
            setErrors(validationErrors);
        }

        if (formStatus === 'success' || formStatus === 'error') {
            setFormStatus('idle');
        }
    };

    const handleBlur = (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name } = event.target;
        setTouched(prev => ({ ...prev, [name as keyof TouchState]: true }));
        const validationErrors = validate(formData);
        setErrors(validationErrors);
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setTouched({ name: true, email: true, phone: true, service: true, message: true });

        const validationErrors = validate(formData);
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            const firstErrorKey = Object.keys(validationErrors)[0] as keyof FormState;
            const errorElement = document.getElementById(firstErrorKey);
            if (errorElement) {
                errorElement.focus();
            }
            return;
        }
        
        setFormStatus('submitting');

        try {
            const response = await fetch(APPS_SCRIPT_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams(formData).toString(),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            if (result.result !== 'success') {
                 throw new Error(`Script error: ${result.message || 'Unknown error'}`);
            }

            setFormStatus('success');
            setFormData(initialFormState);
            setTouched(initialTouchState);
        } catch (error) {
            console.error("Form submission error:", error);
            setFormStatus('error');
        }
    };

    const serviceOptions = [
        'Custom Website Design',
        'E-commerce Store',
        'Brand Strategy & Identity',
        'Local SEO & Marketing',
        'AI Workflows & Automations',
        'AI Assistants',
        'Other Inquiry'
    ];

    const renderField = (
        id: keyof FormState, 
        label: string, 
        IconComponent: React.FC<{ className?: string }>,
        options?: { type?: string; isTextArea?: boolean; isSelect?: boolean; }
    ) => {
        const { type = 'text', isTextArea = false, isSelect = false } = options || {};
        const hasError = touched[id] && errors[id];
        const errorId = `${id}-error`;

        const commonLabelClasses = 'block mb-2 text-sm font-medium';

        const statefulLabelClasses = hasError 
            ? 'text-red-400' 
            : 'text-slate-400 peer-focus-visible:text-cyan-400';
        
        const commonInputClasses = `
            peer block w-full bg-slate-800 border rounded-md py-3 text-white placeholder-slate-500 pl-12 text-base min-h-12
            transition-colors duration-300 focus:outline-none appearance-none
        `;

        const statefulInputClasses = hasError 
            ? 'border-red-500/70 focus-visible:ring-1 focus-visible:ring-red-500/50' 
            : 'border-slate-600 focus-visible:border-cyan-500 focus-visible:ring-1 focus-visible:ring-cyan-500/50';

        return (
            <div>
                <label htmlFor={id} className={`${commonLabelClasses} ${statefulLabelClasses}`}>{label}</label>
                <div className={`relative ${hasError ? 'animate-shake' : ''}`}>
                    <div className={`absolute top-3.5 left-0 pl-4 flex items-center pointer-events-none transition-colors duration-300 text-slate-500 peer-focus-visible:text-cyan-400 ${hasError ? '!text-red-400' : ''}`}>
                        <IconComponent className="w-5 h-5" />
                    </div>
                    
                    {isSelect ? (
                        <>
                            <select
                                id={id}
                                name={id}
                                value={formData[id]}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                aria-invalid={!!hasError}
                                aria-describedby={hasError ? errorId : undefined}
                                aria-required="true"
                                className={`${commonInputClasses} ${statefulInputClasses} pr-10`}
                            >
                                <option value="" disabled>Choose a service</option>
                                {serviceOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                            <ChevronDownIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 pointer-events-none peer-focus-within:text-cyan-400"/>
                        </>
                    ) : (
                        React.createElement(isTextArea ? 'textarea' : 'input', {
                            id: id,
                            name: id,
                            type: type,
                            value: formData[id],
                            onChange: handleChange,
                            onBlur: handleBlur,
                            'aria-invalid': !!hasError,
                            'aria-describedby': hasError ? errorId : undefined,
                            'aria-required': id !== 'phone',
                            autoComplete: id === 'name' ? 'name' : id === 'email' ? 'email' : id === 'phone' ? 'tel' : undefined,
                            placeholder: ' ',
                            rows: isTextArea ? 5 : undefined,
                            className: `${commonInputClasses} ${statefulInputClasses} pr-4`
                        })
                    )}


                </div>
                {hasError && (
                    <p 
                        id={errorId}
                        role="alert" 
                        className="text-red-400 text-sm mt-1.5 ml-1"
                    >
                        {errors[id]}
                    </p>
                )}
            </div>
        );
    };

    return (
        <section id="contact" className="studio-section inquiry" aria-labelledby="contact-heading">
            <div className="editorial-shell studio-split">
                <div>
                    <p className="editorial-label">09 / Contact</p>
                    <h2 id="contact-heading">What are you<br />working on?</h2>
                    <p className="inquiry-note">Tell us a little about your business and what you’d like to change. We’ll follow up with questions and a free quote.</p>
                    <a href="tel:6093006464" className="inline-flex items-center min-h-11">(609) 300-6464</a>
                    <div className="email-line">
                        <a href="mailto:kj@capemaywebdesign.com">kj@capemaywebdesign.com</a>
                        <button type="button" onClick={handleCopy} aria-label={copied ? 'Email copied' : 'Copy email address'}>
                            {copied ? <CheckIcon className="size-4" /> : <ClipboardIcon className="size-4" />}
                        </button>
                    </div>
                    <img className="cape-light" src="/cape-light.svg" alt="" width="540" height="240" loading="eager" decoding="async" />
                </div>
                <div id="contact-form" className="contact-form-panel">
                    <h3 className="text-2xl font-medium tracking-tight text-white mb-2">Request a quote</h3>
                    <p className="text-sm text-slate-400 mb-6">All fields are required except your phone number.</p>
                     {formStatus === 'success' ? (
                        <div role="status" aria-live="polite" className="text-center h-full flex flex-col justify-center items-center py-10 transition-all duration-300 ease-in-out">
                            <AnimatedCheckCircleIcon className="w-20 h-20 mx-auto" />
                            <h3 className="text-2xl font-bold text-white mt-4">Thank you!</h3>
                            <p className="text-slate-300 mt-2 mb-8">Your message has been sent successfully. We'll be in touch soon.</p>
                            <button
                                onClick={() => setFormStatus('idle')}
                                className="inline-flex items-center space-x-2 text-cyan-400 hover:text-cyan-300 font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md px-4 py-2 border border-cyan-500/30 hover:bg-cyan-500/10"
                            >
                                <span>Send Another Message</span>
                                <ArrowRightIcon className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} noValidate>
                            <div className="inquiry-fields">
                                {renderField('name', 'Your Name', UserIcon, { type: 'text' })}
                                {renderField('email', 'Your Email', EnvelopeIcon, { type: 'email' })}
                                {renderField('phone', 'Phone (Optional)', PhoneIcon, { type: 'tel' })}
                                {renderField('service', 'Service of Interest', ClipboardDocumentListIcon, { isSelect: true })}
                                {renderField('message', 'Project details', EnvelopeIcon, { isTextArea: true })}
                            </div>
                            <div className="mt-6">
                                <button
                                    type="submit"
                                    className="group relative overflow-hidden w-full justify-center flex items-center bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-500 hover:from-cyan-200 hover:via-sky-300 hover:to-blue-400 text-white coastal-button font-extrabold py-3.5 px-8 rounded-full transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-0.5 shadow-[0_1px_2px_rgba(34,211,238,0.15),_0_0_20px_rgba(34,211,238,0.2)] hover:shadow-[0_4px_16px_rgba(59,130,246,0.2),_0_0_30px_rgba(34,211,238,0.55)] disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-slate-900"
                                    disabled={formStatus === 'submitting'}
                                >
                                    <span className="absolute inset-0 w-full h-full rounded-full bg-slate-950/15 group-hover:bg-slate-950/5 transition-colors duration-300 pointer-events-none" />
                                    {formStatus === 'submitting' ? (
                                        <span className="relative z-10 flex items-center justify-center">
                                            <SpinnerIcon className="-ml-1 mr-3 h-5 w-5 text-white animate-spin" />
                                            Sending...
                                        </span>
                                    ) : (
                                        <span className="relative z-10 flex items-center space-x-2">
                                            <span>Send Message</span>
                                            <ArrowRightIcon className="w-5 h-5 text-white transition-transform duration-300 group-hover:translate-x-1" />
                                        </span>
                                    )}
                                </button>
                                <div role="status" aria-live="polite">
                                    {formStatus === 'error' && (
                                        <p className="mt-4 text-center text-red-400">
                                            Something went wrong. Please try again later.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </section>
    );
};

export default Contact;
