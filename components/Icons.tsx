
import React from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Trash2, 
  BrainCircuit, 
  Sparkles,
  LayoutDashboard,
  Menu,
  X,
  ArrowRight,
  Sun,
  Moon,
  Sunset,
  Clock,
  Edit2,
  CalendarDays,
  Play,
  Pause,
  Square,
  Timer,
  ChevronRight
} from 'lucide-react';

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  className?: string;
  children?: React.ReactNode;
  strokeWidth?: number | string;
}

const CustomIcon = ({ size = 24, className, children, ...props }: IconProps) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    className={className}
    {...props}
  >
    {children}
  </svg>
);

const CalendarIcon = (props: IconProps) => (
  <CustomIcon {...props}>
    <g fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 12c0-3.771 0-5.657 1.172-6.828S6.229 4 10 4h4c3.771 0 5.657 0 6.828 1.172S22 8.229 22 12v2c0 3.771 0 5.657-1.172 6.828S17.771 22 14 22h-4c-3.771 0-5.657 0-6.828-1.172S2 17.771 2 14z"/>
      <path strokeLinecap="round" d="M7 4V2.5M17 4V2.5M2 9h20" opacity=".5"/>
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 14.5l1.5-1.5v4"/>
      <path strokeLinecap="round" d="M13 16v-2a1 1 0 1 1 2 0v2a1 1 0 1 1-2 0Z"/>
    </g>
  </CustomIcon>
);

const ChartIcon = (props: IconProps) => (
  <CustomIcon {...props}>
    <g fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 12c0-4.714 0-7.071 1.464-8.536C4.93 2 7.286 2 12 2s7.071 0 8.535 1.464C22 4.93 22 7.286 22 12s0 7.071-1.465 8.535C19.072 22 16.714 22 12 22s-7.071 0-8.536-1.465C2 19.072 2 16.714 2 12Z" opacity=".5"/>
      <path strokeLinecap="round" d="M7 18V9m5 9V6m5 12v-5"/>
    </g>
  </CustomIcon>
);

const PlusIcon = (props: IconProps) => (
  <CustomIcon {...props}>
    <path fill="currentColor" d="M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2s10 4.477 10 10" opacity=".5"/>
    <path fill="currentColor" d="M12.75 9a.75.75 0 0 0-1.5 0v2.25H9a.75.75 0 0 0 0 1.5h2.25V15a.75.75 0 0 0 1.5 0v-2.25H15a.75.75 0 0 0 0-1.5h-2.25z"/>
  </CustomIcon>
);

const FlameIcon = (props: IconProps) => (
  <CustomIcon {...props}>
    <path fill="currentColor" fillRule="evenodd" d="M8.887 4.29C6.937 6.135 4.75 9.309 4.75 13.505c0 3.68 3.2 6.746 7.25 6.746s7.25-3.065 7.25-6.746c0-3.267-1.679-5.889-2.975-7.278c-.393.83-.96 1.8-1.675 2.601c-.777.872-1.834 1.66-3.123 1.679c-.873.098-1.964-.247-2.55-1.457c-.497-1.023-.574-2.557-.04-4.758m1.21-1.808c.404.294.617.829.458 1.376c-.743 2.555-.59 3.896-.28 4.536c.27.557.704.665 1.054.619l.05-.007h.05c.678 0 1.377-.42 2.052-1.177c.662-.742 1.2-1.698 1.554-2.5c.326-.736 1.364-1.103 2.055-.417c1.49 1.479 3.66 4.583 3.66 8.592c0 4.6-3.964 8.246-8.75 8.246s-8.75-3.647-8.75-8.246c0-5.295 3.076-9.095 5.36-10.969a1.2 1.2 0 0 1 1.487-.053" clipRule="evenodd"/>
  </CustomIcon>
);

const TargetIcon = (props: IconProps) => (
  <CustomIcon {...props}>
    <g fill="none">
      <path stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" d="M12 12L5.002 6.335c-.43-.347-1.063-.283-1.366.178a10 10 0 0 0-1.295 2.898C.91 14.746 4.077 20.23 9.41 21.66c5.336 1.43 10.819-1.737 12.248-7.071C23.09 9.253 19.923 3.77 14.59 2.34a9.97 9.97 0 0 0-7.502.95"/>
      <path fill="currentColor" d="M9.866 5.595a.75.75 0 1 0 .474 1.423zM17.25 12c0 2.9-2.35 5.25-5.25 5.25v1.5A6.75 6.75 0 0 0 18.75 12zM12 17.25A5.25 5.25 0 0 1 6.75 12h-1.5A6.75 6.75 0 0 0 12 18.75zm0-10.5c2.9 0 5.25 2.35 5.25 5.25h1.5A6.75 6.75 0 0 0 12 5.25zM6.75 12c0-1.269.45-2.43 1.198-3.338L6.79 7.707A6.73 6.73 0 0 0 5.25 12zm3.59-4.982A5.2 5.2 0 0 1 12 6.75v-1.5c-.745 0-1.462.12-2.134.345z" opacity=".5"/>
    </g>
  </CustomIcon>
);

const TrophyIcon = (props: IconProps) => (
  <CustomIcon {...props}>
    <path fill="currentColor" fillRule="evenodd" d="M12 1.25c-1.828 0-3.339.161-4.502.357l-.134.023c-1.01.169-1.85.31-2.507 1.118c-.42.519-.557 1.08-.588 1.705l-.492.164c-.463.154-.87.29-1.191.44c-.348.162-.667.37-.911.709s-.341.707-.385 1.088c-.04.353-.04.78-.04 1.269v.145c0 .402 0 .757.03 1.054c.032.321.103.634.28.936c.179.303.417.517.683.701c.245.17.555.343.907.538l2.64 1.467c.54 1.061 1.281 2.007 2.3 2.69c.887.596 1.952.97 3.213 1.069a.8.8 0 0 0-.053.277v1.75H9.82a1.75 1.75 0 0 0-1.716 1.407l-.219 1.093H6a.75.75 0 0 0 0 1.5h12a.75.75 0 0 0 0-1.5h-1.885l-.219-1.093a1.75 1.75 0 0 0-1.716-1.407h-1.43V17a.8.8 0 0 0-.053-.277c1.261-.1 2.326-.473 3.213-1.068c1.02-.684 1.76-1.63 2.3-2.691l2.64-1.467c.352-.195.662-.368.907-.538c.265-.184.504-.398.682-.7c.178-.303.25-.616.281-.937c.03-.297.03-.652.03-1.054v-.145c0-.488 0-.916-.04-1.269c-.044-.381-.14-.75-.385-1.088c-.244-.339-.563-.547-.91-.71c-.323-.15-.729-.285-1.192-.439l-.492-.164c-.03-.626-.167-1.186-.588-1.705c-.656-.809-1.496-.95-2.506-1.118l-.135-.023A27 27 0 0 0 12 1.25m2.585 20l-.16-.799a.25.25 0 0 0-.245-.201H9.82a.25.25 0 0 0-.245.201l-.16.799zM4.288 6.028l.014-.005c.072 1.52.243 3.2.671 4.77l-1.066-.591c-.389-.217-.633-.353-.809-.475c-.162-.113-.215-.18-.244-.23c-.03-.05-.062-.128-.082-.324a11 11 0 0 1-.022-.938v-.073c0-.539.001-.88.03-1.138c.028-.238.072-.327.112-.381c.039-.055.109-.125.326-.226c.236-.11.56-.219 1.07-.39m15.41-.005c-.071 1.52-.243 3.2-.67 4.77l1.065-.591c.389-.217.633-.353.809-.475c.162-.113.215-.18.244-.23c.03-.05.062-.128.082-.324c.021-.214.022-.493.022-.938v-.073c0-.539-.001-.88-.03-1.138c-.028-.238-.072-.327-.112-.381c-.039-.055-.109-.125-.326-.226c-.236-.11-.56-.219-1.07-.39zM7.748 3.086A25.6 25.6 0 0 1 12 2.75c1.74 0 3.167.153 4.252.336c1.207.204 1.46.28 1.727.608c.262.322.287.628.233 1.983c-.09 2.258-.388 4.696-1.31 6.55c-.456.914-1.052 1.662-1.827 2.182c-.771.517-1.766.841-3.075.841s-2.303-.324-3.074-.841c-.776-.52-1.372-1.268-1.827-2.183c-.923-1.853-1.22-4.29-1.31-6.55c-.054-1.354-.03-1.66.233-1.982c.266-.328.519-.404 1.726-.608" clipRule="evenodd"/>
  </CustomIcon>
);

const MagicWandIcon = (props: IconProps) => (
  <CustomIcon {...props}>
    <g fill="none" stroke="currentColor">
      <path strokeWidth="1.5" d="M3.845 7.922a2.883 2.883 0 1 1 4.077-4.077l12.234 12.233a2.884 2.884 0 0 1-4.078 4.078z"/>
      <path strokeLinecap="round" strokeWidth="1.5" d="m6 10l4-4" opacity=".5"/>
      <path d="M16.1 2.307a.483.483 0 0 1 .9 0l.43 1.095a.48.48 0 0 0 .272.274l1.091.432a.486.486 0 0 1 0 .903l-1.09.432a.5.5 0 0 0-.273.273L17 6.81a.483.483 0 0 1-.9 0l-.43-1.095a.5.5 0 0 0-.273-.273l-1.09-.432a.486.486 0 0 1 0-.903l1.09-.432a.5.5 0 0 0 .273-.274z"/>
      <path d="M19.967 9.13a.483.483 0 0 1 .9 0l.156.399c.05.125.148.224.273.273l.398.158a.486.486 0 0 1 0 .902l-.398.158a.5.5 0 0 0-.273.273l-.156.4a.483.483 0 0 1-.9 0l-.157-.4a.5.5 0 0 0-.272-.273l-.398-.158a.486.486 0 0 1 0-.902l.398-.158a.5.5 0 0 0 .272-.273zM5.133 15.307a.483.483 0 0 1 .9 0l.157.4a.48.48 0 0 0 .272.273l.398.157a.486.486 0 0 1 0 .903l-.398.158a.48.48 0 0 0-.272.273l-.157.4a.483.483 0 0 1-.9 0l-.157-.4a.48.48 0 0 0-.272-.273l-.398-.158a.486.486 0 0 1 0-.903l.398-.157a.48.48 0 0 0 .272-.274z" opacity=".5"/>
    </g>
  </CustomIcon>
);

export const Icons = {
  CheckCircle: CheckCircle2,
  Circle: Circle,
  Trash: Trash2,
  Brain: BrainCircuit,
  Sparkles: Sparkles,
  Dashboard: LayoutDashboard,
  Chart: ChartIcon,
  Plus: PlusIcon,
  Calendar: CalendarIcon,
  Flame: FlameIcon,
  Target: TargetIcon,
  Trophy: TrophyIcon,
  MagicWand: MagicWandIcon,
  Close: X,
  Menu: Menu,
  ArrowRight: ArrowRight,
  Sun: Sun,
  Moon: Moon,
  Sunset: Sunset,
  Clock: Clock,
  Edit: Edit2,
  CalendarDays: CalendarDays,
  Play: Play,
  Pause: Pause,
  Stop: Square,
  Timer: Timer,
  ChevronRight: ChevronRight
};
