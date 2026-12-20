import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ResetForm } from '@/components/forms/AuthForms';
export const metadata: Metadata = { title: 'New password' };
export default function Page() { return <Suspense><ResetForm /></Suspense>; }
