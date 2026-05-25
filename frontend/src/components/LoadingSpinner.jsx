import React from "react";
const sizeClasses = {
	sm: "h-5 w-5 border-2",
	md: "h-8 w-8 border-[3px]",
	lg: "h-12 w-12 border-4",
};

const LoadingSpinner = ({ size = "md" }) => {
	const resolvedSize = sizeClasses[size] || sizeClasses.md;

	return (
		<span
			aria-label="Loading"
			className={`inline-block animate-spin rounded-full border-cyan-400 border-t-transparent ${resolvedSize}`}
		/>
	);
};
export default LoadingSpinner;