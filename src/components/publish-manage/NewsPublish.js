import React from 'react';
import { Table } from 'antd';
import { Link } from 'react-router-dom';

export default function NewsPublis(props) {
  /* ---------- ✅ 表格列配置 ---------- */
  const columns = [
    {
      title: '速报标题',
      dataIndex: 'title',
      render: (title, record) => (
        <Link to={`/news-manage/preview/${record.id}`} style={{ color: '#eb2f96' }}>{title}</Link>
      ),
    },
    {
      title: '作者',
      dataIndex: 'author'
    },
    {
      title: '速报分类',
      dataIndex: 'category',
      render: (category) => <div>{category.title}</div>,
    },
    {
      title: '操作',
      render: (item) => (
        <div>
          {props.button(item.id)}
        </div>
      ),
    },
  ];

  return (
    <Table
      dataSource={props.dataSource}
      columns={columns}
      pagination={{ pageSize: 5 }}
      rowKey={item=>item.id}
    />
  );
}
