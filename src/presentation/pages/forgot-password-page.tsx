'use client';

import React, { useMemo, useState, useTransition } from 'react';
import { Alert, AuthCard, Button, Input, buttonVariants } from '../components';
import { makeForgotPasswordFormValidatorFactory } from '@/main/factories/validation';
import { requestPasswordResetAction } from '../actions';
import { EnvelopeSimpleIcon, KeyIcon } from '@phosphor-icons/react';
import Link from 'next/link';
import { isRedirectError } from '../helpers';

export const ForgotPasswordPage: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
  });
  const [isLoading, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const validator = useMemo(() => makeForgotPasswordFormValidatorFactory(), []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData(prev => ({
      ...prev,
      email: value,
    }));

    if (errors.email) {
      setErrors(prev => ({
        ...prev,
        email: [],
      }));
    }

    if (successMessage) {
      setSuccessMessage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const dataToValidate = {
      email: formData.email,
    };

    const result = validator.validate(dataToValidate);

    if (!result.success) {
      setErrors(result.errors || {});
      return;
    }

    startTransition(async () => {
      try {
        const response = await requestPasswordResetAction(result.data!.email);
        setSuccessMessage(
          response.message ||
            'Se o email existir e estiver verificado, um link de redefinição de senha foi enviado.'
        );
        setFormData({
          email: '',
        });
        setErrors({});
      } catch (error) {
        if (isRedirectError(error)) {
          throw error;
        }

        const errorMessage =
          error instanceof Error ? error.message : String(error);
        console.error('Request password reset error:', errorMessage);

        if (errorMessage.includes('Email not verified')) {
          setErrors({
            general: [
              'Email não verificado. Por favor, verifique seu email antes de solicitar a redefinição de senha.',
            ],
          });
        } else if (errorMessage.includes('Too many')) {
          setErrors({
            general: [
              'Muitas solicitações. Por favor, aguarde antes de tentar novamente.',
            ],
          });
        } else {
          setErrors({
            general: [
              'Erro ao solicitar redefinição de senha. Tente novamente mais tarde.',
            ],
          });
        }
      }
    });
  };

  const footer = (
    <>
      Lembrou a senha?{' '}
      <Link href='/login' className='font-medium text-primary hover:underline'>
        Entrar
      </Link>
    </>
  );

  if (successMessage) {
    return (
      <AuthCard
        icon={<EnvelopeSimpleIcon weight='bold' />}
        iconTone='success'
        title='Confira seu email'
        description={successMessage}
        footer={footer}
      >
        <Link
          href='/login'
          className={buttonVariants({ size: 'lg', className: 'w-full' })}
        >
          Voltar para o login
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      icon={<KeyIcon weight='bold' />}
      title='Esqueceu a senha?'
      description='Informe seu email e enviaremos um link para criar uma nova.'
      footer={footer}
    >
      <form onSubmit={handleSubmit} noValidate className='space-y-5'>
        {errors.general && <Alert tone='danger'>{errors.general[0]}</Alert>}

        <Input
          label='Email'
          type='email'
          autoComplete='email'
          autoFocus
          value={formData.email}
          onChange={handleInputChange}
          error={errors.email?.[0]}
          disabled={isLoading}
          required
          placeholder='seu@email.com'
        />

        <Button
          type='submit'
          size='lg'
          className='w-full'
          isLoading={isLoading}
          loadingText='Enviando...'
        >
          Enviar link
        </Button>
      </form>
    </AuthCard>
  );
};
