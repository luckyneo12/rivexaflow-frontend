import React from 'react';
import ComponentRegistry from './ComponentRegistry';

/**
 * DynamicPageRenderer
 * Takes a JSON array of component schemas and renders them top-to-bottom.
 * 
 * Expected schema format:
 * [
 *   {
 *     id: "unique-uuid",
 *     componentName: "SimpleHero",
 *     props: { title: "Hello", subtitle: "World" }
 *   },
 *   ...
 * ]
 */
const DynamicPageRenderer = ({ layoutData }) => {
    if (!layoutData || !Array.isArray(layoutData) || layoutData.length === 0) {
        return (
            <div className="flex items-center justify-center p-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                <p className="text-slate-500 font-medium">This page is currently empty.</p>
            </div>
        );
    }

    return (
        <div className="dynamic-page-container w-full">
            {layoutData.map((block) => {
                const ComponentToRender = ComponentRegistry[block.componentName];

                if (!ComponentToRender) {
                    return (
                        <div key={block.id || Math.random()} className="p-4 bg-red-50 text-red-500 border border-red-200 rounded-xl mb-4">
                            Missing component mapping for: {block.componentName}
                        </div>
                    );
                }

                return <ComponentToRender key={block.id} {...block.props} />;
            })}
        </div>
    );
};

export default DynamicPageRenderer;
