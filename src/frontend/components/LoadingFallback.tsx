import React, { type ReactNode } from 'react';
import { SkeletonCard } from './SkeletonCard.jsx';

type LoadingFallbackProps = {
	loading: boolean;
	children: ReactNode;
};
export const LoadingFallback = ({
	loading,
	children,
}: LoadingFallbackProps) => {
	if (loading) {
		return <SkeletonCard />;
	}
	return <>{children}</>;
};
