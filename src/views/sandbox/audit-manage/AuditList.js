import React, { useEffect, useState } from 'react'
import { Table, Button, Tag, notification } from 'antd'
import axios from '../../../util/http';
import { useNavigate } from 'react-router-dom'   // ✅ 新增

export default function AuditList() {
  const [dataSource, setdataSource] = useState([])
  const { username } = JSON.parse(localStorage.getItem("token"))
  const navigate = useNavigate();   // ✅ 声明导航函数

  useEffect(() => {
    axios(`/news?author=${username}&auditState_ne=0&publishState_lte=1&_expand=category`)
      .then(res => {
        setdataSource(res.data)
      })
  }, [username])

  const columns = [
    {
      title: '速报标题',
      dataIndex: 'title',
      render: (title, item) => <a href={`#/news-manage/preview/${item.id}`} style={{ color: '#eb2f96' }}>{title}</a>,
    },
    {
      title: '作者',
      dataIndex: 'author',
    },
    {
      title: '速报分类',
      dataIndex: 'category',
      render: (category) => <div>{category.title}</div>,
    },
    {
      title: '审核状态',
      dataIndex: 'auditState',
      render: (auditState) => {
        const colorList = ["", "orange", "green", "red"]
        const auditList = ["", "审核中", "已通过", "未通过"]
        return <Tag color={colorList[auditState]}>{auditList[auditState]}</Tag>
      }
    },
    {
      title: '操作',
      render: (item) => (
        <div>
          {item.auditState === 1 && (
            <Button onClick={() => handeRervert(item)}>撤销</Button>
          )}
          {item.auditState === 2 && (
            <Button danger onClick={()=>handePublish(item)}>发布</Button>
          )}
          {item.auditState === 3 && (
            <Button type="primary" onClick={() => handeUpdate(item)}>更新</Button>
          )}
        </div>
      ),
    },
  ];

  const handeRervert = (item) => {
    setdataSource(dataSource.filter(data => data.id !== item.id))
    axios.patch(`/news/${item.id}`, {
      auditState: 0
    }).then(() => {
      notification.info({
        message: `通知`,
        description: `您可以到草稿箱中查看你的速报`,
        placement: "bottomRight"
      })
    })
  }

  const handeUpdate = (item) => {
    navigate(`/news-manage/update/${item.id}`);
  }

  const handePublish = (item) =>{
    axios.patch(`/news/${item.id}`,{
      "publishState":2,
      "publishTime":Date.now()
    }).then(res=>{
      navigate(`/publish-manage/published`)

      notification.info({
        message: `通知`,
        description: `您可以到[发布管理/已发布]中查看你的速报`,
        placement: "bottomRight"
      })
    })
  }

  return (
    <div>
      <Table
        dataSource={dataSource}
        columns={columns}
        pagination={{ pageSize: 5 }}
        rowKey={item => item.id}
      />
    </div>
  )
}
