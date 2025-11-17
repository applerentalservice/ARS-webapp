import React, { useState } from 'react';

interface AuthScreenProps {
    onLogin: (email: string, pass: string) => boolean;
    onSignUp: (name: string, email: string, pass: string) => boolean;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onSignUp }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        let success = false;
        if (isLogin) {
            success = onLogin(email, password);
            if (!success) setError('Invalid email or password.');
        } else {
            if (name && email && password) {
                success = onSignUp(name, email, password);
                 if (!success) setError('An account with this email already exists.');
            } else {
                setError('Please fill in all fields.');
            }
        }
    };

    return (
        <div className="h-screen w-screen bg-background flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-surface rounded-2xl shadow-xl p-8 space-y-6">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-on-surface">
                        {isLogin ? 'Welcome Back' : 'Create Account'}
                    </h1>
                    <p className="text-on-surface-secondary mt-2">
                        {isLogin ? 'Sign in to continue your journey.' : 'Let\'s get you started.'}
                    </p>
                </div>

                <div className="flex border-b border-white/10">
                    <button
                        onClick={() => { setIsLogin(true); setError(''); }}
                        className={`w-1/2 py-3 font-semibold text-center transition-colors ${isLogin ? 'border-b-2 border-primary text-primary' : 'text-on-surface-secondary'}`}
                    >
                        Login
                    </button>
                    <button
                        onClick={() => { setIsLogin(false); setError(''); }}
                        className={`w-1/2 py-3 font-semibold text-center transition-colors ${!isLogin ? 'border-b-2 border-primary text-primary' : 'text-on-surface-secondary'}`}
                    >
                        Sign Up
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <div>
                            <label className="text-sm font-medium text-on-surface-secondary">Full Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="w-full p-3 mt-1 border border-gray-600 rounded-lg bg-surface-light text-on-surface focus:border-primary focus:ring-primary"
                                placeholder="John Doe"
                            />
                        </div>
                    )}
                    <div>
                        <label className="text-sm font-medium text-on-surface-secondary">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="w-full p-3 mt-1 border border-gray-600 rounded-lg bg-surface-light text-on-surface focus:border-primary focus:ring-primary"
                            placeholder="you@example.com"
                        />
                    </div>
                     <div>
                        <label className="text-sm font-medium text-on-surface-secondary">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="w-full p-3 mt-1 border border-gray-600 rounded-lg bg-surface-light text-on-surface focus:border-primary focus:ring-primary"
                            placeholder="••••••••"
                        />
                    </div>

                    {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                    <button type="submit" className="w-full bg-primary text-white py-3 rounded-xl text-lg font-semibold hover:bg-orange-600 transition-colors shadow-lg">
                        {isLogin ? 'Login' : 'Sign Up'}
                    </button>
                </form>
            </div>
        </div>
    );
};