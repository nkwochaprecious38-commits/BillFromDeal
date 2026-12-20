import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ForgotForm } from '@/components/forms/AuthForms';
export const metadata: Metadata = { title: 'Reset password' };
export default function Page() { return <Suspense><ForgotForm /></Suspense>; }
