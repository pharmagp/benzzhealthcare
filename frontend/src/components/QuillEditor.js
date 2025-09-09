import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import MDEditor from '@uiw/react-md-editor';
import '@uiw/react-md-editor/markdown-editor.css';
import '@uiw/react-markdown-preview/markdown.css';

const QuillEditor = forwardRef(({
  value,
  onChange,
  style,
  readOnly = false,
  placeholder = 'Enter your content here...'
}, ref) => {
  const editorRef = useRef(null);

  useImperativeHandle(ref, () => ({
    getEditor: () => editorRef.current,
    focus: () => editorRef.current?.focus()
  }));

  // Handle change with error boundary
  const handleChange = (val) => {
    try {
      onChange(val || '');
    } catch (error) {
      // Silently handle onChange errors
    }
  };

  return (
    <div className="quill-editor-wrapper" style={style}>
      <MDEditor
        ref={editorRef}
        value={value}
        onChange={handleChange}
        preview="edit"
        hideToolbar={readOnly}
        data-color-mode="light"
        height={300}
        placeholder={placeholder}
      />
    </div>
  );
});

QuillEditor.displayName = 'QuillEditor';

export default QuillEditor;