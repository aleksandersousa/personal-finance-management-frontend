'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Alert,
  AuthCard,
  Button,
  PasswordInput,
  buttonVariants,
} from '../components';
import { makeResetPasswordFormValidatorFactory } from '@/main/factories/validation';
import { resetPasswordAction } from '../actions';
import Link from 'next/link';
import { CheckCircleIcon, KeyIcon, LinkBreakIcon } from '@phosphor-icons/react';
import { isRedirectError } from '../helpers';

export const ResetPasswordPage: React.FC = () => {
  const searchParams = useSearchParams();
  const [formData, setFormData] = useState({
    newPassword: '',
  });
  const [isLoading, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [hasTokenError, setHasTokenError] = useState(false);

  const validator = useMemo(() => makeResetPasswordFormValidatorFactory(), []);

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    if (!tokenParam) {
      setHasTokenError(true);
      setErrors({
        general: ['Token de redefinição não fornecido.'],
      });
    } else {
      setToken(tokenParam);
    }
  }, [searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData(prev => ({
      ...prev,
      newPassword: value,
    }));

    if (errors.newPassword) {
      setErrors(prev => ({
        ...prev,
        newPassword: [],
      }));
    }

    if (errors.general) {
      setErrors(prev => ({
        ...prev,
        general: [],
      }));
    }

    if (successMessage) {
      setSuccessMessage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      setErrors({
        general: ['Token de redefinição não fornecido.'],
      });
      return;
    }

    const dataToValidate = {
      token,
      newPassword: formData.newPassword,
    };

    const result = validator.validate(dataToValidate);

    if (!result.success) {
      setErrors(result.errors || {});
      return;
    }

    startTransition(async () => {
      try {
        const response = await resetPasswordAction(
          result.data!.token,
          result.data!.newPassword
        );
        setSuccessMessage(response.message || 'Senha redefinida com sucesso!');
        setFormData({
          newPassword: '',
        });
        setErrors({});
      } catch (error) {
        if (isRedirectError(error)) {
          throw error;
        }

        const errorMessage =
          error instanceof Error ? error.message : String(error);
        console.error('Reset password error:', errorMessage);

        if (
          errorMessage.includes('Invalid') ||
          errorMessage.includes('expired') ||
          errorMessage.includes('already been used')
        ) {
          setHasTokenError(true);
          setErrors({
            general: [
              'Token inválido ou expirado. Por favor, solicite um novo link de redefinição de senha.',
            ],
          });
        } else if (errorMessage.includes('at least 6 characters')) {
          setErrors({
            newPassword: ['Senha deve ter pelo menos 6 caracteres'],
          });
        } else {
          setErrors({
            general: [
              'Erro ao redefinir senha. Tente novamente ou solicite um novo link.',
            ],
          });
        }
      }
    });
  };

  const loginFooter = (
    <Link href='/login' className='font-medium text-primary hover:underline'>
      Voltar para o login
    </Link>
  );

  if (successMessage) {
    return (
      <AuthCard
        icon={<CheckCircleIcon weight='bold' />}
        iconTone='success'
        title='Senha redefinida'
        description={successMessage}
      >
        <Link
          href='/login'
          className={buttonVariants({ size: 'lg', className: 'w-full' })}
        >
          Entrar com a nova senha
        </Link>
      </AuthCard>
    );
  }

  if (hasTokenError) {
    return (
      <AuthCard
        icon={<LinkBreakIcon weight='bold' />}
        iconTone='danger'
        title='Link inválido ou expirado'
        description={
          errors.general?.[0] ||
          'Solicite um novo link de redefinição de senha.'
        }
        footer={loginFooter}
      >
        <Link
          href='/forgot-password'
          className={buttonVariants({ size: 'lg', className: 'w-full' })}
        >
          Solicitar novo link
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      icon={<KeyIcon weight='bold' />}
      title='Crie uma nova senha'
      description='Escolha uma senha que você não use em outros lugares.'
      footer={loginFooter}
    >
      <form onSubmit={handleSubmit} noValidate className='space-y-5'>
        {errors.general?.[0] && (
          <Alert tone='danger'>{errors.general[0]}</Alert>
        )}

        <PasswordInput
          label='Nova senha'
          autoComplete='new-password'
          autoFocus
          value={formData.newPassword}
          onChange={handleInputChange}
          error={errors.newPassword?.[0]}
          helperText='Mínimo de 8 caracteres'
          disabled={isLoading}
          required
        />

        <Button
          type='submit'
          size='lg'
          className='w-full'
          isLoading={isLoading}
          loadingText='Salvando...'
          disabled={!token}
        >
          Redefinir senha
        </Button>
      </form>
    </AuthCard>
  );
};
