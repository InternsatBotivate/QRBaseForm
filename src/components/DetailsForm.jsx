import React, { useState } from 'react';

const DetailsForm = () => {
    const [formData, setFormData] = useState({
        personName: '',
        phoneNumber: '',
        email: '',
        address: ''
    });

    const [status, setStatus] = useState('idle'); // idle, submitting, success, error

    // Function to add Botivate contact to user's phone (works on Android, iOS, and all devices)
    const addToContacts = () => {
        // Botivate contact details
        const name = 'Botivate';
        const company = 'Demo';
        const phone = '7000041821';
        const email = 'pratap@03gmail.com';
        const website = 'https://www.botivate.in';

        // Create vCard data with proper format
        const vCard = [
            'BEGIN:VCARD',
            'VERSION:3.0',
            'N:;' + name + ';;;',
            'FN:' + name,
            'ORG:' + company,
            'TEL;TYPE=CELL:' + phone,
            'EMAIL:' + email,
            'URL:' + website,
            'END:VCARD'
        ].join('\n');

        // Create Blob - this approach works on Android
        const blob = new Blob([vCard], { type: 'text/vcard' });
        const url = URL.createObjectURL(blob);

        // Create and configure link
        const link = document.createElement('a');
        link.href = url;
        link.download = 'Botivate.vcf';
        link.style.display = 'none';

        // Append to body (required for Android)
        document.body.appendChild(link);

        // Trigger click
        link.click();

        // Cleanup after a delay (for Android compatibility)
        setTimeout(() => {
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }, 100);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('submitting');

        const scriptUrl = import.meta.env.VITE_GOOGLE_SHEET_URL;
        const sheetName = import.meta.env.VITE_SHEET_NAME;

        try {
            // 1. Generate Sequential Serial No (SN-001, SN-002...)
            let serialNo = 'SN-001';
            try {
                const response = await fetch(`${scriptUrl}?sheet=${sheetName}`);
                if (response.ok) {
                    const data = await response.json();
                    if (data.success && data.data && data.data.length > 0) {
                        const rows = data.data;
                        let maxNum = 0;
                        // Find the highest serial number
                        for (let i = 1; i < rows.length; i++) {
                            const row = rows[i];
                            if (row && row.length > 1) {
                                const sn = row[1];
                                if (sn && typeof sn === 'string' && sn.startsWith('SN-')) {
                                    const numberPart = parseInt(sn.replace('SN-', ''), 10);
                                    if (!isNaN(numberPart) && numberPart > maxNum) {
                                        maxNum = numberPart;
                                    }
                                }
                            }
                        }
                        serialNo = `SN-${String(maxNum + 1).padStart(3, '0')}`;
                    }
                }
            } catch (fetchError) {
                console.warn('Network error or sheet empty, defaulting to SN-001', fetchError);
            }

            const timestamp = new Date().toLocaleString();

            // 2. Prepare Payload
            const rowData = [
                timestamp,
                serialNo,
                formData.personName,
                formData.phoneNumber,
                formData.email,
                formData.address
            ];

            const payload = new FormData();
            payload.append('action', 'insert');
            payload.append('sheetName', sheetName);
            payload.append('rowData', JSON.stringify(rowData));

            // Send POST request
            await fetch(scriptUrl, {
                method: 'POST',
                body: payload,
            });

            setStatus('success');

            // Trigger contact download after successful submission
            addToContacts();
            // Reset form after successful submission
            setFormData({
                personName: '',
                phoneNumber: '',
                email: '',
                address: ''
            });
            // Reset status after 3 seconds
            setTimeout(() => setStatus('idle'), 3000);

        } catch (error) {
            console.error('Error saving to sheet:', error);
            setStatus('error');
            setTimeout(() => setStatus('idle'), 3000);
        }
    };

    const handleCancel = () => {
        setFormData({
            personName: '',
            phoneNumber: '',
            email: '',
            address: ''
        });
        setStatus('idle');
    };

    return (
        <div className="w-full max-w-2xl mx-auto p-6 sm:p-8 glass-panel animate-fade-in relative z-10">
            {/* Success Popup */}
            {status === 'success' && (
                <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-2xl p-8 shadow-2xl transform animate-bounce-in max-w-sm mx-4 text-center">
                        <div className="w-20 h-20 bg-gradient-to-tr from-green-400 to-emerald-500 rounded-full mx-auto flex items-center justify-center mb-6 shadow-lg shadow-green-500/30">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Success!</h2>
                        <p className="text-gray-600">Your details have been submitted successfully.</p>
                    </div>
                </div>
            )}

            {/* Error Popup */}
            {status === 'error' && (
                <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-2xl p-8 shadow-2xl transform animate-bounce-in max-w-sm mx-4 text-center">
                        <div className="w-20 h-20 bg-gradient-to-tr from-red-400 to-rose-500 rounded-full mx-auto flex items-center justify-center mb-6 shadow-lg shadow-red-500/30">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Oops!</h2>
                        <p className="text-gray-600">Something went wrong. Please try again.</p>
                    </div>
                </div>
            )}

            <div className="mb-4 sm:mb-6 text-center">
                <h1 className="text-xl sm:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
                    Share Your Details
                </h1>
                <p className="text-gray-500 mt-1 text-xs sm:text-sm">Please fill in your information below</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-medium text-gray-700 ml-1">Person Name</label>
                        <input
                            required
                            name="personName"
                            value={formData.personName}
                            onChange={handleChange}
                            placeholder="Person Name"
                            className="input-field"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-medium text-gray-700 ml-1">Phone Number</label>
                        <input
                            required
                            type="tel"
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleChange}
                            placeholder="+91 1234567890"
                            className="input-field"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-medium text-gray-700 ml-1">Email</label>
                        <input
                            required
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="email@example.com"
                            className="input-field"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-medium text-gray-700 ml-1">Address</label>
                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            placeholder="Address"
                            className="input-field min-h-[100px] resize-y"
                        />
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4">
                    <button
                        type="button"
                        onClick={handleCancel}
                        className="w-full sm:flex-1 btn-secondary order-2 sm:order-1"
                        disabled={status === 'submitting'}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="w-full sm:flex-1 btn-primary flex justify-center items-center order-1 sm:order-2"
                        disabled={status === 'submitting'}
                    >
                        {status === 'submitting' ? (
                            <div className="flex items-center gap-2">
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Saving...</span>
                            </div>
                        ) : 'Save'}
                    </button>
                </div>
            </form>

            {/* Footer */}
            <div className="mt-6 pt-4 border-t border-gray-200 text-center">
                <p className="text-xs text-gray-400">
                    Powered By{' '}
                    <a
                        href="https://www.botivate.in"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-500 hover:text-indigo-600 font-medium transition-colors"
                    >
                        Botivate
                    </a>
                </p>
            </div>
        </div>
    );
};

export default DetailsForm;
