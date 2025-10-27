import React, { useState, useEffect, useRef } from 'react';
import { Button, Table, Popconfirm, Switch, Modal, message } from 'antd';
import axios from '../../../util/http';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import UserForm from '../../../components/user-manage/UserForm';

export default function UserList() {
  const [dataSource, setDataSource] = useState([]);
  const [isAddVisible, setIsAddVisible] = useState(false);
  const [isUpdateVisible, setIsUpdateVisible] = useState(false);
  const [isUpdateDisabled, setIsUpdateDisabled] = useState(false);
  const [roleList, setRoleList] = useState([]);
  const [regionList, setRegionList] = useState([]);
  const [current, setCurrent] = useState(null);

  const addForm = useRef(null);
  const updateForm = useRef(null);

  // ✅ 获取用户数据
  useEffect(() => {
    axios.get('/users?_expand=role').then((res) => {
      setDataSource(res.data);
    });
  }, []);

  // ✅ 获取区域数据
  useEffect(() => {
    axios.get('/regions').then((res) => {
      setRegionList(res.data);
    });
  }, []);

  // ✅ 获取角色列表
  useEffect(() => {
    axios.get('/roles').then((res) => {
      setRoleList(res.data);
    });
  }, []);

  /* ---------- 删除用户 ---------- */
  const handleDelete = async (record) => {
    await axios.delete(`/users/${record.id}`);
    setDataSource(dataSource.filter((item) => item.id !== record.id));
    message.success('删除成功');
  };

  /* ---------- 状态切换 ---------- */
  const handleChange = (item) => {
    item.roleState = !item.roleState;
    setDataSource([...dataSource]);
    axios.patch(`/users/${item.id}`, {
      roleState: item.roleState,
    });
  };

  /* ---------- 更新提交 ---------- */
  const updateFormOK = () => {
    updateForm.current.validateFields().then((value) => {
      setIsUpdateVisible(false);

      setDataSource(
        dataSource.map((item) =>
          item.id === current.id
            ? {
                ...item,
                ...value,
                role: roleList.find((r) => r.id === value.roleId),
              }
            : item
        )
      );

      axios.patch(`/users/${current.id}`, value);
      message.success('用户信息已更新');
    });
  };

  /* ---------- 添加提交 ---------- */
  const addFormOK = () => {
    addForm.current.validateFields().then((value) => {
      setIsAddVisible(false);
      addForm.current.resetFields();

      axios
        .post('/users', {
          ...value,
          roleState: true,
          default: false,
        })
        .then((res) => {
          setDataSource([
            ...dataSource,
            { ...res.data, role: roleList.find((r) => r.id === value.roleId) },
          ]);
          message.success('添加成功');
        });
    });
  };

  /* ---------- 表格 ---------- */
  const columns = [
    {
      title: '区域',
      dataIndex: 'region',
      render: (region) => <b>{region === '' ? '幻想乡' : region}</b>,
    },
    {
      title: '角色名称',
      dataIndex: 'role',
      render: (role) => role?.roleName || '无角色',
    },
    {
      title: '用户名',
      dataIndex: 'username',
    },
    {
      title: '用户状态',
      render: (_, record) => (
        <Switch
          checked={record.roleState}
          disabled={record.default}
          onChange={() => handleChange(record)}
        />
      ),
    },
    {
      title: '操作',
      render: (_, record) => (
        <>
          <Popconfirm
            title="你确定要删除？"
            okText="确定"
            cancelText="取消"
            onConfirm={() => handleDelete(record)}
          >
            <Button
              danger
              shape="circle"
              icon={<DeleteOutlined />}
              disabled={record.default}
            />
          </Popconfirm>

          <Button
            type="primary"
            shape="circle"
            icon={<EditOutlined />}
            disabled={record.default}
            onClick={() => {
              setCurrent(record);
              setIsUpdateVisible(true);
              setIsUpdateDisabled(record.roleId === 1);

              // ✅ 延迟到 Modal 渲染完成后再设置表单值
              setTimeout(() => {
                if (updateForm.current) {
                  updateForm.current.setFieldsValue(record);
                }
              }, 0);
            }}
            style={{ marginLeft: 8 }}
          />
        </>
      ),
    },
  ];

  return (
    <div>
      <Button type="primary" onClick={() => setIsAddVisible(true)}>
        添加用户
      </Button>

      <Table
        dataSource={dataSource}
        columns={columns}
        pagination={{ pageSize: 5 }}
        rowKey="id"
        style={{ marginTop: 16 }}
      />

      {/* ---------- 添加用户 ---------- */}
      <Modal
        open={isAddVisible}
        title="添加用户"
        okText="确定"
        cancelText="取消"
        onCancel={() => setIsAddVisible(false)}
        onOk={addFormOK}
      >
        <UserForm ref={addForm} regionList={regionList} roleList={roleList} />
      </Modal>

      {/* ---------- 更新用户 ---------- */}
      <Modal
        open={isUpdateVisible}
        title="更新用户"
        okText="更新"
        cancelText="取消"
        onCancel={() => setIsUpdateVisible(false)}
        onOk={updateFormOK}
      >
        <UserForm
          ref={updateForm}
          regionList={regionList}
          roleList={roleList}
          isUpdateDisabled={isUpdateDisabled}
        />
      </Modal>
    </div>
  );
}
