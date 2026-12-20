import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SignupForm } from '@/components/forms/AuthForms';
export const metadata: Metadata = { title: 'Get started' };
export default function Page() { return <Suspense><SignupForm /></Suspense>; }
