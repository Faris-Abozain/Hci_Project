import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import Spinner from './Spinner';

/**
 * Base button. Renders a <button>, a react-router <Link> (via `to`) or an <a> (via `href`).
 * variant: primary | secondary | ghost | soft | danger | soft-danger | white | glass
 */
const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    leftIcon: LeftIcon = null,
    rightIcon: RightIcon = null,
    loading = false,
    disabled = false,
    block = false,
    to,
    href,
    type = 'button',
    className = '',
    children,
    ...rest
  },
  ref,
) {
  const iconSize = size === 'sm' ? 15 : 17;
  const classes = ['btn', `btn--${variant}`, `btn--${size}`, block ? 'btn--block' : '', className]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {loading ? (
        <Spinner size={iconSize} />
      ) : LeftIcon ? (
        <LeftIcon size={iconSize} strokeWidth={2.2} aria-hidden="true" />
      ) : null}
      <span className="btn__label">{children}</span>
      {RightIcon && !loading ? <RightIcon size={iconSize} strokeWidth={2.2} aria-hidden="true" /> : null}
    </>
  );

  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a ref={ref} href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button ref={ref} type={type} className={classes} disabled={disabled || loading} {...rest}>
      {content}
    </button>
  );
});

export default Button;
