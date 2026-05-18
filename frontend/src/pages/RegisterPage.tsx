import React from 'react';
import { Zap } from 'lucide-react';
import RegisterForm from '../components/auth/RegisterForm';

const RegisterPage: React.FC = () => (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <div className="inline-flex p-3 rounded-2xl bg-indigo-600 mb-4">
          <Zap className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Create an account</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Start managing your leads with GigFlow</p>
      </div>
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-8">
        <RegisterForm />
      </div>
    </div>
  </div>
);

export default RegisterPage;
