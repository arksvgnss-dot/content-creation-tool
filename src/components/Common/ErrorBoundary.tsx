import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Result, Button, Typography } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';

const { Paragraph, Text } = Typography;

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
    window.location.reload();
  };

  private handleReset = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 48, minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Result
            status="error"
            title="Something went wrong"
            subTitle="The application encountered an unexpected runtime error. Your settings and API keys are safe."
            extra={[
              <Button type="primary" key="reload" icon={<ReloadOutlined />} onClick={this.handleReload}>
                Reload Application
              </Button>,
              <Button key="tryAgain" onClick={this.handleReset}>
                Dismiss & Try Again
              </Button>,
            ]}
          >
            {this.state.error && (
              <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'left', background: 'rgba(0,0,0,0.05)', padding: 16, borderRadius: 8 }}>
                <Paragraph>
                  <Text strong>Error Details:</Text>
                </Paragraph>
                <Paragraph code style={{ whiteSpace: 'pre-wrap' }}>
                  {this.state.error.toString()}
                </Paragraph>
              </div>
            )}
          </Result>
        </div>
      );
    }

    return this.props.children;
  }
}
