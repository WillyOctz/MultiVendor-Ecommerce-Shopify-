import { useEffect, useRef, useState } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import dynamic from 'next/dynamic';
import styles from './RichTextEditor.module.css';

const RichTextEditor = ({
    value,
    onChange,
}: {
    value: string;
    onChange: (content: string) => void;
}) => {
    const [editorValue, setEditorValue] = useState(value || "");
    const quillRef = useRef<ReactQuill>(null);

    useEffect(() => {
        if (quillRef.current) {
            // Fix for duplicate toolbars
            const toolbars = document.querySelectorAll(".ql-toolbar");
            if (toolbars.length > 1) {
                toolbars.forEach((toolbar, index) => {
                    if (index > 0) {
                        toolbar.remove();
                    }
                });
            }
        }
    }, []);

    const modules = {
        toolbar: {
            container: [
                [{ 'font': [] }],
                [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
                [{ 'size': ['small', false, 'large', 'huge'] }],
                ['bold', 'italic', 'underline', 'strike'],
                [{ 'color': [] }, { 'background': [] }],
                [{ 'script': 'sub'}, { 'script': 'super' }],
                [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                [{ 'indent': '-1'}, { 'indent': '+1' }],
                [{ 'align': [] }],
                ['blockquote', 'code-block'],
                ['link', 'image', 'video'],
                ['clean']
            ],
        }
    };

    return (
        <div className={styles.richTextEditorContainer}> {/* ← Use CSS module class */}
            <ReactQuill
                ref={quillRef}
                theme="snow"
                value={editorValue}
                onChange={(content) => {
                    setEditorValue(content);
                    onChange(content);
                }}
                modules={modules}
                placeholder="Write a detailed product description here..."
                className="bg-transparent border border-gray-700 text-white rounded-md"
                style={{
                    minHeight: "250px",
                }}
            />
            {/* ← REMOVE THE style jsx TAG COMPLETELY */}
        </div>
    )
}


export default dynamic(() => Promise.resolve(RichTextEditor), { 
  ssr: false,
  loading: () => <div className="min-h-[250px] border border-gray-700 rounded-md p-4">Loading editor...</div>
});