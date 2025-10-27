import React, { forwardRef, useEffect, useState, useImperativeHandle } from 'react';
import { Form, Input, Select } from 'antd';

const UserForm = forwardRef(({ regionList, roleList, isUpdateDisabled }, ref) => {
  const [isDisabled, setIsDisabled] = useState(false);
  const [form] = Form.useForm();

  // 暴露 form 的方法给父组件
  useImperativeHandle(ref, () => ({
    setFieldsValue: (data) => form.setFieldsValue(data),
    validateFields: () => form.validateFields(),
    resetFields: () => form.resetFields(),
  }));

  // 控制区域选择是否禁用
  useEffect(() => {
    setIsDisabled(isUpdateDisabled);
  }, [isUpdateDisabled]);

  return (
    <Form form={form} layout="vertical">
      <Form.Item
        name="username"
        label="用户名"
        rules={[{ required: true, message: '请输入用户名' }]}
      >
        <Input />
      </Form.Item>

      <Form.Item
        name="password"
        label="密码"
        rules={[{ required: true, message: '请输入密码' }]}
      >
        <Input.Password />
      </Form.Item>

      <Form.Item
        name="region"
        label="区域"
        rules={isDisabled ? [] : [{ required: true, message: '请选择区域' }]}
      >
        <Select
          disabled={isDisabled}
          options={regionList?.map(item => ({
            label: item.region,
            value: item.value,
            key: item.id
          }))}
        />
      </Form.Item>

      <Form.Item
        name="roleId"
        label="角色"
        rules={[{ required: true, message: '请选择角色' }]}
      >
        <Select
          onChange={(value) => {
            if (value === 1) {
              setIsDisabled(true);
              form.setFieldsValue({ region: "" });
            } else {
              setIsDisabled(false);
            }
          }}
          options={roleList?.map(item => ({
            label: item.roleName,
            value: item.id,
            key: item.id
          }))}
        />
      </Form.Item>
    </Form>
  );
});

export default UserForm;
