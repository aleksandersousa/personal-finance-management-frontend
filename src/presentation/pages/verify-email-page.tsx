'use client';

import React, { useEffect, useState, useTransition } from 'react';
import { useSearchParams } from 'next/navigation';
import { Alert, AuthCard, Button, Input, buttonVariants } from '../components';
import { verifyEmailAction, resendVerificationEmailAction } from '../actions';
import Link from 'next/link';
import {
  CheckCircleIcon,
  CircleNotchIcon,
  LinkBreakIcon,
} from '@phosphor-icons/react';

export const VerifyEmailPage: React.FC = () => {
  const searchParams = useSearchParams();
  const [isVerifying, startVerification] = useTransition();
  const [verificationResult, setVerificationResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [resendEmail, setResendEmail] = useState<string>('');
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setVerificationResult({
        success: false,
        message: 'Token de verificação não fornecido.',
      });
      return;
    }

    startVerification(async () => {
      try {
        const result = await verifyEmailAction(token);
        setVerificationResult({
          success: result.success,
          message: result.message,
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        setVerificationResult({
          success: false,
          message:
            errorMessage ||
            'Erro ao verificar email. O token pode estar expirado ou inválido.',
        });
      }
    });
  }, [searchParams]);

  const handleResendVerification = async () => {
    if (!resendEmail || !resendEmail.includes('@')) {
      setResendMessage({
        type: 'error',
        text: 'Por favor, insira um email válido.',
      });
      return;
    }

    setIsResending(true);
    setResendMessage(null);

    try {
      const result = await resendVerificationEmailAction(resendEmail);
      setResendMessage({
        type: 'success',
        text: result.message || 'Email de verificação reenviado com sucesso!',
      });
    } catch (error) {
      setResendMessage({
        type: 'error',
        text: 'Erro ao reenviar email de verificação. Tente novamente.',
      });
    } finally {
      setIsResending(false);
    }
  };

  if (isVerifying || !verificationResult) {
    return (
      <AuthCard
        icon={<CircleNotchIcon className='animate-spin' weight='bold' />}
        title='Verificando seu email'
        description='Só um instante...'
      />
    );
  }

  if (verificationResult.success) {
    return (
      <AuthCard
        icon={<CheckCircleIcon weight='bold' />}
        iconTone='success'
        title='Email verificado'
        description={
          verificationResult.message || 'Sua conta está pronta para uso.'
        }
      >
        <Link
          href='/login'
          className={buttonVariants({ size: 'lg', className: 'w-full' })}
        >
          Entrar
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      icon={<LinkBreakIcon weight='bold' />}
      iconTone='danger'
      title='Não foi possível verificar'
      description={verificationResult.message}
      footer={
        <Link
          href='/login'
          className='font-medium text-primary hover:underline'
        >
          Voltar para o login
        </Link>
      }
    >
      <form
        noValidate
        className='space-y-4'
        onSubmit={event => {
          event.preventDefault();
          handleResendVerification();
        }}
      >
        <p className='text-sm text-muted-foreground'>
          O link pode ter expirado. Informe seu email para receber um novo.
        </p>
        {resendMessage && (
          <Alert tone={resendMessage.type === 'success' ? 'success' : 'danger'}>
            {resendMessage.text}
          </Alert>
        )}
        <Input
          label='Email'
          type='email'
          autoComplete='email'
          value={resendEmail}
          onChange={e => setResendEmail(e.target.value)}
          placeholder='seu@email.com'
          disabled={isResending}
          required
        />
        <Button
          type='submit'
          size='lg'
          className='w-full'
          isLoading={isResending}
          loadingText='Enviando...'
          disabled={!resendEmail}
        >
          Enviar novo link
        </Button>
      </form>
    </AuthCard>
  );
};
