'use client';

import React, { useMemo, useState, useTransition, useEffect } from 'react';
import { Alert, AuthCard, Button, Input, PasswordInput } from '../components';
import { makeLoginFormValidator } from '@/main/factories/validation';
import { loginAction, resendVerificationEmailAction } from '../actions';
import { EnvelopeIcon, ClockIcon } from '@phosphor-icons/react';
import Link from 'next/link';
import { isRedirectError } from '../helpers';
import { useCountdownTimer } from '../hooks';

export const LoginPage: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [isLoading, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isEmailNotVerified, setIsEmailNotVerified] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [remainingDelaySeconds, setRemainingDelaySeconds] = useState(0);

  const { formattedTime, isActive: isDelayed } = useCountdownTimer(
    remainingDelaySeconds
  );

  const validator = useMemo(() => makeLoginFormValidator(), []);

  useEffect(() => {
    if (isDelayed && remainingDelaySeconds > 0) {
      setErrors({
        general: [`Muitas tentativas. Tente novamente em: ${formattedTime}`],
      });
    } else if (!isDelayed && remainingDelaySeconds === 0) {
      setErrors(prev => {
        const newErrors = { ...prev };
        if (newErrors.general) {
          const filtered = newErrors.general.filter(
            msg => !msg.includes('Muitas tentativas')
          );
          if (filtered.length === 0) {
            delete newErrors.general;
          } else {
            newErrors.general = filtered;
          }
        }
        return newErrors;
      });
    }
  }, [isDelayed, remainingDelaySeconds, formattedTime]);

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

    if (isDelayed) {
      return;
    }

    const dataToValidate = {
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
        const loginResult = await loginAction(result.data!);

        if (!loginResult?.success) {
          setErrors({
            general: [
              loginResult?.error ||
                'Erro ao fazer login. Verifique suas credenciais.',
            ],
          });

          if (loginResult?.remainingDelaySeconds) {
            setRemainingDelaySeconds(loginResult.remainingDelaySeconds);
            setIsEmailNotVerified(false);
          } else if (loginResult?.isEmailNotVerified) {
            setIsEmailNotVerified(true);
          }

          return;
        }

        setFormData({
          email: '',
          password: '',
        });
        setErrors({});
        setIsEmailNotVerified(false);
        setResendMessage(null);
        setRemainingDelaySeconds(0);
      } catch (error) {
        if (isRedirectError(error)) {
          throw error;
        }

        setErrors({
          general: ['Erro ao fazer login. Verifique suas credenciais.'],
        });
      }
    });
  };

  const handleResendVerification = async () => {
    if (!formData.email) return;

    setIsResending(true);
    setResendMessage(null);

    try {
      const result = await resendVerificationEmailAction(formData.email);
      setResendMessage({
        type: 'success',
        text: result.message || 'Email de verificação reenviado com sucesso!',
      });
    } catch (error) {
      console.log('error', error);
      setResendMessage({
        type: 'error',
        text: 'Erro ao reenviar email de verificação. Tente novamente.',
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthCard
      title='Bem-vindo de volta'
      description='Entre para ver como está o seu mês.'
      footer={
        <>
          Novo por aqui?{' '}
          <Link
            href='/register'
            className='font-medium text-primary hover:underline'
          >
            Criar conta gratuita
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className='space-y-5'>
        {errors.general && (
          <Alert
            tone={isDelayed ? 'warning' : 'danger'}
            icon={isDelayed ? <ClockIcon weight='bold' /> : undefined}
            action={
              isEmailNotVerified &&
              !isDelayed && (
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={handleResendVerification}
                  isLoading={isResending}
                >
                  <EnvelopeIcon weight='bold' />
                  Reenviar email de verificação
                </Button>
              )
            }
          >
            {isDelayed
              ? `Muitas tentativas. Tente novamente em ${formattedTime}.`
              : errors.general[0]}
          </Alert>
        )}

        {resendMessage && (
          <Alert tone={resendMessage.type === 'success' ? 'success' : 'danger'}>
            {resendMessage.text}
          </Alert>
        )}

        <Input
          label='Email'
          type='email'
          autoComplete='email'
          autoFocus
          value={formData.email}
          onChange={handleInputChange('email')}
          error={errors.email?.[0]}
          disabled={isLoading}
          required
        />

        <div className='space-y-1.5'>
          <PasswordInput
            label='Senha'
            autoComplete='current-password'
            value={formData.password}
            onChange={handleInputChange('password')}
            error={errors.password?.[0]}
            disabled={isLoading}
            required
          />
          <div className='text-right'>
            <Link
              href='/forgot-password'
              className='text-sm font-medium text-primary hover:underline'
            >
              Esqueceu a senha?
            </Link>
          </div>
        </div>

        <Button
          type='submit'
          size='lg'
          className='w-full'
          isLoading={isLoading}
          loadingText='Entrando...'
          disabled={isDelayed}
        >
          {isDelayed ? `Aguarde ${formattedTime}` : 'Entrar'}
        </Button>
      </form>
    </AuthCard>
  );
};
