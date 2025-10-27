import React from 'react';
import { Editor } from '@tinymce/tinymce-react';

export default function NewsEditor({ value = '', onChange }) {
  return (
    <Editor
      tinymceScriptSrc={`https://cdn.tiny.cloud/1/q482cy7yjt5vksky1t9uvc43wll2kjr0l9ooxmddfhvy4nxq/tinymce/6/tinymce.min.js`}
      initialValue={value}      // ✅ 只初始化一次
      onEditorChange={onChange} // 内容变化时回传
      init={{
        height: 300,
        menubar: false,
        plugins: 'lists link image code',
        toolbar: 'undo redo | bold italic | bullist numlist | link image | code',
      }}
    />
  );
}
