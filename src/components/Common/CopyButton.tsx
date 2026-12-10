import React, { useState } from 'react';
import { Button, Tooltip, App } from 'antd';
import { CopyOutlined, CheckOutlined } from '@ant-design/icons';
import { copyToClipboard } from '../../utils/exportUtils';

interface CopyButtonProps {
  text: string;
  label?: string;
  size?: 'small' | 'middle' | 'large';
  type?: 'default' | 'primary' | 'dashed' | 'link' | 'text';
  iconOnly?: boolean;
  tooltip?: string;
}

export const CopyButton: React.FC<CopyButtonProps> = ({
  text,
  label = 'Copy',
  size = 'small',
  type = 'default',
  iconOnly = false,
  tooltip = 'Copy to clipboard',
}) => {
  const { message } = App.useApp();
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const success = await copyToClipboard(text);
    if (success) {
      setCopied(true);
      message.success('Copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } else {
      message.error('Failed to copy to clipboard.');
    }
  };

  const buttonNode = (
    <Button
      size={size}
      type={type}
      icon={copied ? <CheckOutlined style={{ color: '#10b981' }} /> : <CopyOutlined />}
      onClick={handleCopy}
    >
      {!iconOnly && (copied ? 'Copied!' : label)}
    </Button>
  );

  return tooltip ? <Tooltip title={copied ? 'Copied!' : tooltip}>{buttonNode}</Tooltip> : buttonNode;
};
