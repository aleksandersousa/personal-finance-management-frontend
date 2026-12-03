'use client';

import React, { useMemo, useState, useTransition } from 'react';
import { Alert, AuthCard, Button, Input, PasswordInput } from '../components';
import { makeRegistrationFormValidator } from '@/main/factories/validation';
import { registrationAction, resendVerificationEmailAction } from '../actions';
import Link from 'next/link';
import { EnvelopeSimpleIcon } from '@phosphor-icons/react';
import { isRedirectError } from '../helpers';

export const RegistrationPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [isLoading, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState<string>('');
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const validator = useMemo(() => makeRegistrationFormValidator(), []);

  const handleInputChange =
    (field: keyof typeof formData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setFormData(prev => ({
        ...prev,
        [field]: value,
      }));

      if (errors[field]) {
        setErrors(prev => ({
          ...prev,
          [field]: [],
        }));
      }
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const dataToValidate = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
    };

    const result = validator.validate(dataToValidate);

    if (!result.success) {
      setErrors(result.errors || {});
      return;
    }

    startTransition(async () => {
      try {
        await registrationAction(result.data!);
        setRegistrationSuccess(true);
        setUserEmail(result.data!.email);
        setFormData({
          name: '',
          email: '',
          password: '',
        });
        setErrors({});
      } catch (error) {
        if (isRedirectError(error)) {
          throw error;
        }

        setErrors({
          general: ['Erro ao criar conta. Tente novamente.'],
        });
      }
    });
  };

  const handleResendVerification = async () => {
    if (!userEmail) return;

    setIsResending(true);
    setResendMessage(null);

    try {
      const result = await resendVerificationEmailAction(userEmail);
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

  const loginLink = (
    <Link href='/login' className='font-medium text-primary hover:underline'>
      Entrar
    </Link>
  );

  if (registrationSuccess) {
    return (
      <AuthCard
        icon={<EnvelopeSimpleIcon weight='bold' />}
        iconTone='success'
        title='Confira seu email'
        description={
          <>
            Enviamos um link de ativação para{' '}
            <span className='font-medium text-foreground'>{userEmail}</span>.
            Abra o email e clique no link para ativar sua conta.
          </>
        }
        footer={<>Já ativou? {loginLink}</>}
      >
        <div className='space-y-4'>
          {resendMessage && (
            <Alert
              tone={resendMessage.type === 'success' ? 'success' : 'danger'}
            >
              {resendMessage.text}
            </Alert>
          )}
          <Button
            type='button'
            variant='outline'
            size='lg'
            className='w-full'
            onClick={handleResendVerification}
            isLoading={isResending}
            loadingText='Reenviando...'
          >
            Reenviar email
          </Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title='Crie sua conta'
      description='Organize suas contas e veja seu mês em um só lugar.'
      footer={<>Já tem uma conta? {loginLink}</>}
    >
      <form onSubmit={handleSubmit} noValidate className='space-y-5'>
        {errors.general && <Alert tone='danger'>{errors.general[0]}</Alert>}

        <Input
          label='Nome'
          type='text'
          autoComplete='name'
          autoFocus
          value={formData.name}
          onChange={handleInputChange('name')}
          error={errors.name?.[0]}
          disabled={isLoading}
          required
        />

        <Input
          label='Email'
          type='email'
          autoComplete='email'
          value={formData.email}
          onChange={handleInputChange('email')}
          error={errors.email?.[0]}
          disabled={isLoading}
          required
        />

        <PasswordInput
          label='Senha'
          autoComplete='new-password'
          value={formData.password}
          onChange={handleInputChange('password')}
          error={errors.password?.[0]}
          helperText='Mínimo de 8 caracteres'
          disabled={isLoading}
          required
        />

        <Button
          type='submit'
          size='lg'
          className='w-full'
          isLoading={isLoading}
          loadingText='Criando conta...'
        >
          Criar conta
        </Button>
      </form>
    </AuthCard>
  );
};
